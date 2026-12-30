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
  bus.connect(ac.destination);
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
