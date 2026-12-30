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
  if (muted || paused || document.hidden || !armed || !ac) return;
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

// Web Audio 优先。部分内置浏览器不能解码 MP3 或恢复音频上下文，改用同一份内嵌 MP3。
let useMedia = false,
  mediaPlayer = null,
  mediaTheme = -1,
  mediaSection = '',
  mediaBlocked = false;
let waking = false,
  wakeTimeout = 0;
function isMusicPlaying() {
  if (!armed || muted || paused || document.hidden) return false;
  if (useMedia) return mediaPlayer && !mediaPlayer.paused && mediaPlayer.currentTime > 0;
  return ac?.state === 'running' && !!musicNode;
}
function switchToMedia() {
  if (useMedia) return;
  useMedia = true;
  stopScore(true);
  music = null;
  mediaPlayer = document.createElement('audio');
  mediaPlayer.preload = 'auto';
  mediaPlayer.setAttribute('playsinline', '');
  mediaPlayer.hidden = true;
  document.body.appendChild(mediaPlayer);
  mediaPlayer.addEventListener('error', () => {
    mediaBlocked = true;
  });
  sound();
}
function syncMedia(s, gain) {
  const el = mediaPlayer;
  if (mediaTheme !== theme) {
    el.pause();
    el.src = 'data:audio/mpeg;base64,' + scores[theme].data;
    mediaTheme = theme;
    mediaSection = '';
    mediaBlocked = false;
  }
  const end = scores[theme].midnight;
  const start = end - limit - 10;
  if ((s === 'lost' && age >= 3) || (s === 'cheer' && age >= 4.3)) {
    if (!el.paused) el.pause();
    return;
  }
  if (mediaSection !== s) {
    const at = { menu: 0, race: start + elapsed, tick: end - 10 + age, cheer: end + age, lost: 0 }[
      s
    ];
    if (!(mediaSection === 'tick' && s === 'cheer')) el.currentTime = at;
    mediaSection = s;
    if (!mediaBlocked) startMedia();
  }
  if (s === 'menu' && el.currentTime >= 10) el.currentTime = 0;
  if (s === 'race' && el.currentTime >= end - 10) el.currentTime = start;
  if (el.lastGain !== gain) {
    el.volume = cl(gain, 0, 1);
    el.lastGain = gain;
  }
}
function startMedia() {
  if (!mediaPlayer || muted || paused || document.hidden) return;
  mediaBlocked = false;
  mediaPlayer.play()?.catch((e) => {
    if (e.name !== 'AbortError' && mediaPlayer.paused) mediaBlocked = true;
  });
}
function unlock() {
  if (document.hidden) return;
  if (!armed) {
    armed = true;
    try {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      ac = new AudioEngine();
      bus = ac.createGain();
      musicDuck = ac.createGain();
      bus.connect(musicDuck).connect(ac.destination);
      for (const [kind, data] of Object.entries(hitSamples)) {
        decodeTrack(data)
          .then((b) => (hitBuffers[kind] = b))
          .catch((e) => (audioFault = e.message));
      }
      decodeTrack('__VOICE__')
        .then((b) => (voice = b))
        .catch((e) => (audioFault = e.message));
    } catch (e) {
      audioFault = e.message;
      switchToMedia();
    }
  }
  if (ac && ac.state !== 'running' && ac.state !== 'closed') {
    if (!waking) {
      waking = true;
      wakeTimeout = setTimeout(() => {
        waking = false;
        if (ac.state !== 'running' && !document.hidden && !paused && !muted) switchToMedia();
      }, 1250);
    }
    ac.resume()
      .then(() => {
        if (ac.state === 'running') {
          clearTimeout(wakeTimeout);
          waking = false;
        }
      })
      .catch(() => switchToMedia());
  }
  if (ac?.state === 'closed') switchToMedia();
  sound();
  if (useMedia && mediaPlayer.paused && (mediaBlocked || (mode !== 'win' && mode !== 'fail')))
    startMedia();
}
// 手指离开屏幕时再尝试唤醒音频，兼容在按下阶段尚未授权的设备。
for (const event of ['pointerup', 'touchend', 'click', 'keydown']) {
  window.addEventListener(event, unlock, { capture: true, passive: true });
}

function announce(i) {
  if (!voice || !ac) return;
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
  mediaPlayer?.pause();
  mediaSection = '';
  if (useMedia) return;
  stopScore();
  music = null;
  musicTheme = -1;
  // 每局只保留当前主题的解码数据。快速重开时丢弃上一局还没加载完的结果。
  decodeTrack(scores[id].data)
    .then((b) => {
      if (id !== requestedTheme || useMedia) return;
      music = b;
      musicTheme = id;
    })
    .catch((e) => {
      if (id === requestedTheme) {
        audioFault = e.message;
        switchToMedia();
      }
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
  if (s === 'silent') {
    if (mediaPlayer && !mediaPlayer.paused) mediaPlayer.pause();
    mediaSection = '';
    return;
  }
  if (s === 'tick' && voice && clockNo !== Math.floor(age)) {
    clockNo = Math.floor(age);
    if (clockNo < 10) announce(clockNo);
  }
  if (!useMedia && music && theme === musicTheme && !musicNode) startScore(s);
  const gain =
    scores[theme].gain *
    (s === 'race' && (cashOut || mode === 'draft')
      ? 0.24
      : s === 'tick'
        ? 0.107
        : s === 'cheer'
          ? age < 2.15
            ? 0.185
            : 0.47
          : s === 'race'
            ? 0.49
            : 0.42);
  if (useMedia) {
    syncMedia(s, gain);
    return;
  }
  if (bus.lastGain !== gain) {
    bus.lastGain = gain;
    bus.gain.setTargetAtTime(gain, ac.currentTime, 0.07);
  }
}
