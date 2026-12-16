// Distances are metres. Each zone is a fixed, repeatable segment.
export const length = 300;
export const zones = [
  [
    "Palm Isles",
    "Follow the shells through the palms.",
    1,
    0x006bdd,
    0x98edff,
    0x0152a6,
    0x01d7c1,
    ["crate", "log", "rock", "shark"],
  ],
  [
    "Marina Bay",
    "Launch off ramps and dodge drifting buoys.",
    1,
    0x0873e6,
    0xffefbc,
    0x1549af,
    0x1ac0ea,
    ["buoy", "yacht", "log", "buoy"],
  ],
  [
    "Pirate Bay",
    "Clear broken piers and pass the galleon.",
    1,
    0x7554c4,
    0xffbb72,
    0x162864,
    0x287e95,
    ["plank", "crate", "barrel", "wreck"],
  ],
  [
    "Wave Canyon",
    "Carve along the raised edges of the swell.",
    2,
    0x095ba5,
    0x69effa,
    0x083998,
    0x00bab4,
    ["rock", "whirl", "shark", "rock"],
  ],
  [
    "Sunken City",
    "Weave between towers and under bridges.",
    2,
    0x923dc1,
    0xff936d,
    0x281f73,
    0xf45876,
    ["car", "pillar", "car", "buoy"],
  ],
  [
    "Glacier Pass",
    "Turn early on the ice. Icebergs can fall.",
    2,
    0x173d96,
    0xb0e8ff,
    0x1056af,
    0x8adbfa,
    ["ice", "floe", "ice", "rock"],
  ],
  [
    "Whale Sound",
    "Watch for spouts. Ride the backs of whales.",
    2,
    0x0047a1,
    0xffccad,
    0x153084,
    0x1aa8ca,
    ["whale", "shark", "whale", "whirl"],
  ],
  [
    "Lava Strait",
    "Avoid falling rocks and rising geysers.",
    2,
    0x3f1245,
    0xff7940,
    0x2c2044,
    0xb93a34,
    ["fire", "geyser", "rock", "fire"],
  ],
  [
    "Storm Eye",
    "Crosswinds pull the board sideways.",
    3,
    0x130e49,
    0x779acc,
    0x031845,
    0x056f8b,
    ["twister", "spark", "whirl", "buoy"],
  ],
  [
    "Kraken Deep",
    "Watch the tentacles and escape the vortex.",
    3,
    0x100832,
    0x9953b4,
    0x11104b,
    0x542e92,
    ["arm", "whirl", "arm", "shark"],
  ],
  [
    "Neon Current",
    "Trace the glowing trail through the reef.",
    3,
    0x050d41,
    0x155ba5,
    0x05154b,
    0x007580,
    ["jelly", "whirl", "jelly", "arm"],
  ],
  [
    "Rainbow Sky",
    "Chain ramps across the sky and outrun the beast.",
    3,
    0x403ab3,
    0xffcbeb,
    0x7545de,
    0x0fbadb,
    ["prism", "log", "prism", "spark"],
  ],
];
export const events = [
  "Galleon crossing",
  "Icefall",
  "Supercell",
  "Kraken surge",
];
export const indexAt = (s) => Math.floor(Math.max(s, 0) / length) % 12;
export const extent = (s) => zones[indexAt(s)][2];
export function bend(s) {
  if (s < 0) return 0;
  const j = indexAt(s),
    p = s % 300,
    amp = [0.55, 1.8, 2.6, 5.4, 3, 3.6, 2.9, 3, 3.7, 4, 4.4, 4.1][j];
  return (
    amp *
    Math.sin((p * Math.PI * (j === 3 ? 6 : 4)) / 300) *
    Math.min(1, p / 32, (300 - p) / 32)
  );
}
export function bank(s, x) {
  if (s < 42) {
    let q = Math.max(0, s) / 42;
    return 4.9 * (1 - q) * (1 - q);
  }
  const z = indexAt(s),
    f = Math.min(1, (s % 300) / 15, (300 - (s % 300)) / 15);
  return z === 3
    ? f * 1.34 * Math.pow(Math.abs(x) / 5.7, 2)
    : z === 11
      ? f * (1.7 + 1.36 * Math.sin(s * 0.09))
      : 0;
}
export const specials = [
  "buoy",
  "yacht",
  "plank",
  "barrel",
  "wreck",
  "car",
  "pillar",
  "ice",
  "floe",
  "fire",
  "geyser",
  "twister",
  "spark",
  "jelly",
  "prism",
  "ramp",
  "ship",
  "avalanche",
  "cyclone",
  "beast",
  "sweep",
  "cargo",
  "breaker",
  "pearl",
  "spring",
  "pod",
  "whaleride",
];
export const bossTypes = ["ship", "avalanche", "cyclone", "beast"];
export function shape(o, dist) {
  const distLeft = o.s - dist;
  if (o.attack === 4 || o.attack === 1)
    return (
      o.base +
      o.side *
        Math.min(9, Math.max(0, distLeft - 2) * (o.attack === 4 ? 0.19 : 0.31))
    );
  if (
    o.type === "buoy" ||
    o.type === "car" ||
    o.type === "yacht" ||
    o.type === "twister" ||
    o.type === "jelly"
  )
    return o.base + Math.sin(o.phase + distLeft * 0.185) * 0.79;
  if (o.type === "ship" || o.type === "cyclone")
    return o.base - Math.sign(o.base) * Math.min(0, 4 - distLeft * 0.51);
  if (o.type === "arm")
    return o.base + 0.37 * Math.sin(o.phase + distLeft * 0.3);
  return o.base ?? o.x;
}
export function heightAt(o, dist) {
  const gap = Math.max(0, o.s - dist);
  if (o.type === "fire" || o.type === "avalanche" || o.type === "cargo")
    return Math.min(11, Math.max(0, (gap - 6) * 0.72));
  if (o.type === "geyser" || o.type === "spark" || o.type === "arm")
    return -Math.min(3.9, Math.max(0, (gap - 10) * 0.247));
  return 0;
}
