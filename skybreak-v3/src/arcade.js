// Local coordinates are metres along, across and above the course centreline.
export const trapTypes = [
  ["Snare", "Slows the next rival for 1.6 s.", "≋"],
  ["Vortex", "Pushes a rival sideways.", "◎"],
  ["Frost", "Sluggish steering for 2 s.", "❄"],
];
export const rewards = [
  "GOLD RUSH",
  "RAINBOW",
  "MAGNET",
  "SHIELD",
  "SECOND CHANCE",
  "SUPER FEVER",
];
export const stages = [0, 5, 10, 15, 20, 30];
export const tints = [
  "#e9faff",
  "#24aaff",
  "#bd67ff",
  "#ffdc3c",
  "#ff5032",
  "#78fff4",
];
export const tier = (p) =>
  stages.reduce((a, n, i) => (p.combo >= n ? i : a), 0);
export const goal = (r, hard) =>
  Math.round((r.count * [38, 60, 82][hard]) / 50) * 50;
export function prepare(r, random) {
  let trap = 0;
  for (const gate of r.gates) {
    const a = gate.opts[0];
    if (a.type === "item" && (gate.i === 0 || gate.i % 8 === 1)) {
      a.type = "trap";
      a.payload = 10 + (trap++ % 3);
    }
  }
  // A separate seeded stream keeps the original course and ordinary gate intact.
  let prev = 0;
  while (prev + 12 < r.count - 2) {
    const choices = [];
    for (let i = prev + 12; i <= prev + 18 && i < r.count - 2; i++) {
      const gate = r.gates[i],
        a = gate.opts[0];
      if (!["hoop", "knife", "over", "under", "drift"].includes(a.type))
        continue;
      const before = r.gates[i - 1].opts[0],
        after = r.gates[i + 1].opts[0];
      for (const side of [-1, 1]) {
        const x = a.x + side * (a.rx + 8.5 + (a.type === "drift" ? 6.4 : 0));
        if (Math.abs(x) > 22.5) continue;
        const cost =
          Math.abs(x - before.x) +
          Math.abs(x - after.x) +
          (a.type === "drift" ? 8 : 0) +
          random() * 30;
        choices.push({ i, x, cost, y: a.y });
      }
    }
    if (!choices.length) {
      prev++;
      continue;
    }
    const pick = choices.sort((a, b) => a.cost - b.cost)[0];
    prev = pick.i;
    r.gates[prev].opts.push({
      type: "gold",
      x: pick.x,
      y: pick.y,
      rx: 6.6,
      ry: 6.6,
      reward: Math.floor(random() * 6),
    });
  }
}
export const stats = () => ({
  score: 0,
  perfectChain: 0,
  bestCombo: 0,
  bestPass: 0,
  passList: [],
  passTimes: {},
  pressure: 0,
  trapHits: 0,
  trapGrace: 0,
  fever: 0,
  assist: 0,
  rainbow: 0,
  second: false,
  shieldCharge: false,
  evo: 0,
  sonic: 0,
  sonicReady: true,
  lowTime: 0,
  lastPass: -100,
  boom: 0,
  lastGrade: "",
  sweep: 0,
  earned: false,
  final: false,
});
export function signal(
  g,
  p,
  msg,
  kind = "rush",
  priority = 3,
  voice = null,
  extra = {},
) {
  if (!p.id) g.events.push({ msg, kind, priority, voice, ...extra });
}
export function rearTarget(g, p) {
  // Activation is 9 m aft plus 140 ms. Ignore aircraft already inside that blind spot.
  return g.planes
    .filter(
      (b) =>
        b !== p &&
        !b.down &&
        !b.finish &&
        !b.shield &&
        !b.fever &&
        !b.inv &&
        !b.trapGrace &&
        p.s - b.s > 13 + 0.16 * b.speed &&
        p.s - b.s < Math.min(220, 2.4 * b.speed) &&
        Math.hypot((p.x - b.x) / 6.7, (p.y - b.y) / 5.1) < 1.05,
    )
    .sort((a, b) => b.s - a.s)[0];
}
export function launchTrap(g, p, i) {
  // Fired into the slipstream, fixed to the track. One trigger, never the owner.
  if (
    g.zones.some(
      (z) =>
        z.i >= 10 &&
        z.life > 0 &&
        (z.owner === p.id ||
          (Math.abs(z.s - p.s + 9) < (p.id ? 58 : 12) &&
            Math.hypot(p.x - z.x, p.y - z.y) < 13)),
    )
  ) {
    signal(g, p, "AIRSPACE BUSY · HOLD", "rush", 3);
    return false;
  }
  if (p.id && g.elapsed < 3 + p.id * 0.22) return false;
  if (
    p.id &&
    p.s > g.p.s &&
    p.s - g.p.s < g.p.speed * 0.77 + 9 &&
    Math.hypot(p.x - g.p.x, p.y - g.p.y) < 11
  )
    return false;
  const z = {
    owner: p.id,
    i,
    x: p.x,
    y: p.y,
    s: Math.max(0, p.s - 9),
    life: 5.5,
    armedAt: g.elapsed + 0.14,
  };
  g.zones.push(z);
  signal(
    g,
    p,
    trapTypes[i - 10][0].toUpperCase() + " DEPLOYED",
    "drop",
    4,
    "trap",
  );
  return true;
}
export function resolveTraps(g, p, prev) {
  if (p.finish || p.down || p.inv || p.shield || p.fever || p.trapGrace) return;
  for (const z of g.zones) {
    if (
      z.i < 10 ||
      z.life <= 0 ||
      z.owner === p.id ||
      g.elapsed < z.armedAt ||
      p.s < z.s - 3 ||
      prev > z.s + 3
    )
      continue;
    if (Math.hypot((p.x - z.x) / 6.7, (p.y - z.y) / 5.1) > 1) continue;
    z.life = 0;
    if (p.shieldCharge) {
      p.shieldCharge = false;
      p.inv = 0.7;
      signal(g, p, "SHIELD BLOCK");
      break;
    }
    p.trapGrace = 2.65;
    if (z.i === 10) p.slow = Math.max(p.slow, 1.6);
    if (z.i === 11) {
      p.push = (p.x >= z.x ? 1 : -1) * 58;
      p.lift += 17;
    }
    if (z.i === 12) p.freeze = Math.max(p.freeze, 2);
    const owner = g.planes[z.owner];
    if (!owner.finish) {
      owner.trapHits++;
      owner.score += 125;
    }
    signal(g, owner, "TRAP HIT  +125", "hit", 5, "hit");
    signal(g, p, trapTypes[z.i - 10][0].toUpperCase() + " HIT", "miss", 5);
    break;
  }
}
export function danger(g, p) {
  let threat = null;
  for (const z of g.zones) {
    if (
      z.i < 10 ||
      z.life <= 0 ||
      z.owner === p.id ||
      z.s - p.s < 0 ||
      z.s - p.s > Math.max(85, p.speed * 1.6)
    )
      continue;
    if (Math.hypot(z.x - p.x, z.y - p.y) < 11 && (!threat || z.s < threat.s))
      threat = z;
  }
  return threat;
}
export function fever(g, p) {
  if (p.fever > 0) return;
  p.fever = 4;
  p.boom = 0.55;
  signal(g, p, "FEVER  /  4 SEC", "boom", 6, "fever");
}
export function ring(g, p, o, r) {
  const grade = r < 0.45 ? "PERFECT" : r < 0.75 ? "GREAT" : "GOOD";
  p.lastGrade = grade;
  p.perfectChain = r < 0.45 ? p.perfectChain + 1 : 0;
  p.bestCombo = Math.max(p.combo, p.bestCombo);
  const points =
    (r < 0.45 ? 100 : r < 0.75 ? 70 : 40) + Math.min(50, (p.combo - 1) * 5);
  p.score += points;
  const n = p.perfectChain,
    beat = (p.combo - 1) % 8;
  if (n === 3) p.surge = Math.max(p.surge, 1.15);
  if (n === 5 || beat === 7) p.boom = 0.55;
  if (n === 8) fever(g, p);
  signal(
    g,
    p,
    grade + "  +" + points,
    "music",
    2,
    n === 5 ? "boom" : n === 2 ? "perfect" : null,
    { beat, grade, n },
  );
  if (o.type === "gold") {
    if (o.reward === 0) p.surge = Math.max(3, p.surge);
    if (o.reward === 1) p.rainbow = 5;
    if (o.reward === 2) p.assist = 3;
    if (o.reward === 3) p.shieldCharge = true;
    if (o.reward === 4) p.second = true;
    if (o.reward === 5) fever(g, p);
    p.score += 200;
    signal(g, p, rewards[o.reward] + "  +200", "gold", 5);
  }
}
export function miss(g, p) {
  p.perfectChain = 0;
  const saved = p.second;
  if (saved) p.second = false;
  else p.combo = 0;
  signal(g, p, saved ? "SECOND CHANCE" : "RING MISSED", "miss", 2);
}
export function updateArcade(g, p, dt) {
  if (p.down || p.finish) return;
  p.evo +=
    Math.sign(tier(p) - p.evo) * Math.min(Math.abs(tier(p) - p.evo), dt * 6.25);
  const next = g.r.gates[p.i];
  if (
    !p.id &&
    next?.opts[1]?.type === "gold" &&
    p.goldPreview !== p.i &&
    next.s - p.s < p.speed * 1.6
  ) {
    p.goldPreview = p.i;
    signal(g, p, "GOLD ROUTE", "preview", 1);
  }
  if (p.speed > 121 && p.sonicReady) {
    p.sonicReady = false;
    p.sonic = 0.75;
    p.boom = 0.55;
    signal(g, p, "SONIC BREAK", "boom", 4, "boom");
  }
  if (p.speed < 104) p.sonicReady = true;
  if (p.y < -13 && [0, 6].includes(g.r.id) && p.speed > 72) {
    p.lowTime += dt;
    if (p.lowTime >= 0.75) {
      p.lowTime -= 0.75;
      p.score += 45;
      signal(g, p, "SEA SKIM  +45", "rush", 1);
    }
  } else p.lowTime = 0;
  if (!p.final && g.r.length - p.s < 1000) {
    p.final = true;
    signal(g, p, "FINAL RUSH", "rush", 5, "final");
  }
  if (!p.earned && p.score >= g.target) {
    p.earned = true;
    signal(g, p, "TARGET REACHED", "gold", 5, "target");
  }
}
export function passes(g, wasAhead) {
  const p = g.p;
  if (p.down || g.elapsed < 1) return;
  p.passList = p.passList.filter((a) => g.elapsed - a.time < 4);
  for (const b of wasAhead) {
    if (
      b.down ||
      b.finish ||
      p.s <= b.s ||
      g.elapsed - (p.passTimes[b.id] ?? -10) < 6
    )
      continue;
    p.passTimes[b.id] = g.elapsed;
    p.lastPass = g.elapsed;
    p.passList.push({ id: b.id, time: g.elapsed });
    const n = p.passList.length;
    p.bestPass = Math.max(p.bestPass, n);
    p.passes++;
    p.score += 25 + 10 * Math.min(n - 1, 4);
    const close = Math.hypot(p.x - b.x, p.y - b.y) < 10 && !p.burst && !b.burst;
    if (close) p.score += 55;
    const names = [
      "NICE PASS",
      "DOUBLE PASS",
      "TRIPLE PASS",
      "UNSTOPPABLE",
      "SKY DOMINATOR",
    ];
    const k = Math.min(n - 1, 4);
    signal(
      g,
      p,
      close && n === 1 ? "WINGTIP PASS  +80" : names[k] + "  ×" + n,
      "pass",
      n > 1 ? 4 : 2,
      close && n === 1
        ? "near"
        : ["nice", "double", "triple", "streak", "boss"][k],
      { pan: Math.sign(b.x - p.x) },
    );
  }
  if (p.rank === 8) p.wasLast = true;
  if (p.rank === 1 && p.wasLast && !p.comeback) {
    p.comeback = true;
    signal(g, p, "LAST TO FIRST", "rush", 5, "back");
  }
}
