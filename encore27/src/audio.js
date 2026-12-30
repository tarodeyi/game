// 主题顺序与 scenery.js 一致。每首曲子从不同位置切入，让合奏落在零点。
const scores = [
  { name: '落霞巡游', data: '__HARBOR__', midnight: 79.55, gain: 1.15 },
  { name: '极光铃舞', data: '__AURORA__', midnight: 73.22, gain: 0.94 },
  { name: '钟城迎新', data: '__CLOCKTOWER__', midnight: 75.45, gain: 0.92 },
];
let musicNode,
  voiceNode,
  bus,
  voice,
  music,
  musicTheme = -1,
  requestedTheme = -1,
  section = '',
  audioFault = '',
  armed = false;

const hitSamples = { armor: '__ARMOR__', basket: '__BASKET__', spark: '__SPARK__' };
const hitBuffers = {};
const activeHits = new Set();
let musicDuck;

function stopHits() {
  for (const source of activeHits) source.stop();
  activeHits.clear();
  if (musicDuck) {
    musicDuck.gain.cancelScheduledValues(ac.currentTime);
    musicDuck.gain.setValueAtTime(1, ac.currentTime);
  }
}

function playHit(kind, heavy = false) {
  if (muted || paused || document.hidden || !armed) return;
  const buffer = hitBuffers[kind];
  if (!buffer) return beep(kind === 'armor' ? 362 : kind === 'basket' ? 650 : 850);
  const now = ac.currentTime;
  const source = ac.createBufferSource();
  source.buffer = buffer;
  // 连击逐渐升调，闪避后蓄力破甲的撞击更低沉。
  source.playbackRate.value = (heavy ? 0.88 : 1) * (1 + 0.025 * cl(combo - 1, 0, 6));
  const level = ac.createGain();
  level.gain.value = kind === 'armor' ? 0.79 : kind === 'basket' ? 0.61 : 0.72;
  source.connect(level).connect(ac.destination);
  activeHits.add(source);
  source.onended = () => activeHits.delete(source);
  source.start(now);
  // 只轻压背景音乐，保留其他音效和英文报时原有的音量。
  const gain = musicDuck.gain;
  gain.cancelScheduledValues(now);
  gain.setTargetAtTime(0.74, now, 0.009);
  gain.setTargetAtTime(1, now + 0.09, 0.055);
}

async function decodeTrack(data) {
  let bytes;
  if (Uint8Array.fromBase64) bytes = Uint8Array.fromBase64(data);
  else {
    const raw = atob(data);
    bytes = new Uint8Array(raw.length);
    for (let j = 0; j < raw.length; j++) bytes[j] = raw.charCodeAt(j);
  }
  return ac.decodeAudioData(bytes.buffer);
}

function unlock() {
  if (!window.AudioContext) return;
  ac ??= new AudioContext();
  if (ac.state === 'suspended') ac.resume();
  if (armed) return;
  armed = true;
  bus = ac.createGain();
  musicDuck = ac.createGain();
  bus.connect(musicDuck).connect(ac.destination);
  for (const [kind, data] of Object.entries(hitSamples)) {
    decodeTrack(data)
      .then((buffer) => (hitBuffers[kind] = buffer))
      .catch((e) => (audioFault = e.message));
  }
  decodeTrack('__VOICE__')
    .then((b) => (voice = b))
    .catch((e) => (audioFault = e.message));
}
window.addEventListener('pointerdown', unlock, true);
window.addEventListener('keydown', unlock, true);

function announce(i) {
  if (!voice) return;
  voiceNode?.stop();
  voiceNode = ac.createBufferSource();
  voiceNode.buffer = voice;
  let output = ac.createGain();
  output.gain.value = 1.86;
  voiceNode.connect(output).connect(ac.destination);
  voiceNode.start(0, i, i === 10 ? 2.55 : 0.96);
}
function stopScore(immediate = false) {
  const old = musicNode;
  if (!old) return;
  if (immediate) old.stop();
  else {
    old.fade.gain.setTargetAtTime(0, ac.currentTime, 0.042);
    old.stop(ac.currentTime + 0.19);
  }
  musicNode = null;
}
function requestScore(id) {
  requestedTheme = id;
  stopScore();
  music = null;
  musicTheme = -1;
  // 每局只保留当前主题的解码数据。快速重开时丢弃上一局还没加载完的结果。
  decodeTrack(scores[id].data)
    .then((b) => {
      if (id !== requestedTheme) return;
      music = b;
      musicTheme = id;
    })
    .catch((e) => {
      if (id === requestedTheme) audioFault = e.message;
    });
}
function startScore(s) {
  const end = scores[theme].midnight;
  const raceStart = end - limit - 10;
  const offset = {
    menu: 0,
    race: raceStart + elapsed,
    tick: end - 10 + age,
    cheer: end + age,
    lost: 0,
  }[s];
  if (offset >= music.duration || (s === 'cheer' && age > 4.2)) return;
  const node = ac.createBufferSource();
  node.buffer = music;
  node.fade = ac.createGain();
  node.fade.gain.value = 0;
  node.fade.gain.setTargetAtTime(1, ac.currentTime, 0.05);
  node.connect(node.fade).connect(bus);
  node.loop = s === 'menu' || s === 'race';
  if (node.loop) {
    node.loopStart = s === 'race' ? raceStart : 0;
    node.loopEnd = s === 'race' ? end - 10 : 10;
  }
  node.start(0, offset);
  if (s === 'lost' || s === 'cheer') {
    const length = s === 'lost' ? 3 : 4.3 - age;
    node.fade.gain.setTargetAtTime(0, ac.currentTime + max(0, length - 0.67), 0.16);
    node.stop(ac.currentTime + length);
  }
  musicNode = node;
}
function sound() {
  if (!armed) return;
  if (requestedTheme !== theme) requestScore(theme);
  const s =
    paused || muted || document.hidden
      ? 'silent'
      : mode === 'bridge'
        ? 'tick'
        : mode === 'win'
          ? 'cheer'
          : mode === 'fail'
            ? 'lost'
            : mode === 'play' || (mode === 'draft' && fromRace)
              ? 'race'
              : 'menu';
  if (section !== s) {
    if (s === 'silent') stopHits();
    // 不打断倒计时后自然衔接的尾奏。
    if (s !== 'cheer' || section !== 'tick') stopScore(s === 'silent');
    else if (musicNode) {
      musicNode.fade.gain.setTargetAtTime(0, ac.currentTime + 3.7, 0.16);
      musicNode.stop(ac.currentTime + 4.4);
    }
    voiceNode?.stop();
    section = s;
    if (s === 'cheer' && age < 0.35) announce(10);
  }
  if (s === 'silent') return;
  if (s === 'tick' && voice && clockNo !== Math.floor(age)) {
    clockNo = Math.floor(age);
    if (clockNo < 10) announce(clockNo);
  }
  if (music && theme === musicTheme && !musicNode) startScore(s);
  const gain =
    scores[theme].gain *
    (s === 'race' && (cashOut || mode === 'draft')
      ? 0.14
      : s === 'tick'
        ? 0.107
        : s === 'cheer'
          ? age < 2.15
            ? 0.185
            : 0.47
          : s === 'race'
            ? 0.36
            : 0.25);
  if (bus.lastGain !== gain) {
    bus.lastGain = gain;
    bus.gain.setTargetAtTime(gain, ac.currentTime, 0.07);
  }
}
