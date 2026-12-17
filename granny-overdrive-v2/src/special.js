// Distances in metres. Three.js meshes use the same gap curves as collisions.
export const offers = [
  ["EGGS", "Winged walker", "Extra speed and a six-second jet boost."],
  ["RICE", "Heavy trolley", "A giant cart sweeps rivals aside."],
  ["CABBAGE", "Rolling greens", "Drop a volley of cabbages behind you."],
  ["OIL", "Slipstream", "Carry extra speed after the jets stop."],
  ["PORK", "Shoulder barge", "A wide spinning bag clears both sides."],
  ["DRUMSTICKS", "Dog team", "A team of three, then Biscuit pulls solo."],
  ["MAHJONG", "Lucky hand", "Earn an extra $8 every time you fire."],
];
export const chapters = [
  ["NO WALLET!", "First place. Left my purse at home!"],
  ["RESTOCK!", "Last in line. First in the new batch!"],
  ["PRO CONTRACT", "They want me on the racing team!"],
  ["NO WALKERS", "Banned from aisle three. Again."],
  ["BAD BISCUIT!", "The dog ate the entire shopping list!"],
  ["PHOTO FINISH", "Overtook a car. Lost both slippers!"],
  ["WRONG TOWN", "I missed the store by two whole towns!"],
  ["STILL SPINNING", "Parked it. The wheels disagree."],
  ["GRANNY ACADEMY", "The champion wants driving lessons!"],
  ["READ THE LABEL", "Half price? That was yesterday!"],
];
export function epilogue(g, save) {
  const list = [
    g.place === 1,
    g.place === 8,
    !g.crashes,
    g.crashes >= 5,
    g.eggs >= 38,
    g.place === 1 && g.passes > 0 && g.t - g.lastPass < 3,
    g.peak >= 300,
    g.drifts >= 5,
    save.wins >= 3,
    true,
  ];
  const pool = list.flatMap((ok, i) => (ok ? [i] : [])),
    fresh = pool.filter((i) => !save.pages.includes(i)),
    choices = fresh.length ? fresh : pool.filter((i) => i !== save.lastPage);
  return choices.length
    ? choices[Math.floor(Math.random() * choices.length)]
    : pool[0];
}
export function layout(seed) {
  const path = [
    [280, "dog", 0],
    [770, "dance", 1],
    [1320, "bus", -1],
    [1850, "bar", 0],
    [2280, "melon", 1],
    [2750, "train", -1],
    [3290, "cart", 1],
    [3710, "pipe", 0],
    [4135, "gap", 0],
    [4580, "cart", -1],
    [4970, "melon", -1],
    [5310, "door", 0],
  ];
  return path.map(([s, k, a], i) => ({
    s,
    k,
    a: a * (seed % 2 ? -1 : 1),
    i,
    done: false,
    seen: false,
  }));
}
export const title = {
  dog: "SAUSAGE CHASE!",
  dance: "DANCE MOB",
  bus: "CROSS TRAFFIC",
  bar: "LOW BARRIER",
  melon: "MELON ROLL",
  train: "EXPRESS TRAIN",
  cart: "LOOSE CARTS",
  pipe: "PIPE TUNNEL",
  gap: "BROKEN BRIDGE",
  door: "CLOSING TIME",
};
export function cueFor(e, d, v) {
  const soon = d < Math.max(11, v * 0.55);
  if (["bar", "door"].includes(e.k)) return soon ? "DUCK NOW!" : "SWIPE DOWN";
  if (e.k === "gap") return soon ? "JUMP NOW!" : "GET READY TO JUMP";
  if (e.k === "pipe") return "STAY CENTER";
  if (e.k === "dog") return "GO, BISCUIT!";
  return e.a > 0 ? "KEEP RIGHT  ›" : "‹  KEEP LEFT";
}
export const offset = (e, t) => e.a * (3.8 + 0.49 * Math.sin(t * 3.25 + e.i));
export function missed(e, x, y, duck, t) {
  if (e.k === "dog") return false;
  if (e.k === "gap") return y < 0.62;
  if (["bar", "door"].includes(e.k)) return !duck || y > 0.1;
  if (e.k === "pipe") return Math.abs(x) > 1.98 || y > 1.43;
  if ((e.k === "melon" && y > 1.28) || (e.k === "cart" && y > 1.74))
    return false;
  return Math.abs(x - offset(e, t)) > 2.41;
}
export function checkGate(g, e) {
  const fail = missed(e, g.x, g.y, g.duck, g.t);
  if (e.k === "dog") {
    g.puppy = 4.5;
    g.boost = 3;
    return "dog";
  }
  if (fail && !g.rush && !g.shield) {
    g.crashes++;
    g.v = Math.max(12, g.v * 0.54);
    g.hit = 0.74;
    g.shield = 1.18;
    g.boost = 0;
    g.drift = 0;
    return "hit";
  }
  if (!fail) {
    g.clears++;
    g.boost = Math.max(1.3, g.boost);
    return "gate";
  }
  return "smash";
}
export const fashions = [
  [
    ["Steel", 0, 0xa0c0da],
    ["Champagne", 60, 0xffb41b],
    ["Carbon", 90, 0x253354],
    ["Laser", 115, 0x19fcef],
    ["Jade", 140, 0x04de91],
    ["Candy", 170, 0xff4aba],
    ["Royal", 200, 0x9153ff],
  ],
  [
    ["Floral", 0, 0xf1297c],
    ["Track star", 55, 0xd21427],
    ["Disco", 85, 0x8235e2],
    ["Sea breeze", 105, 0x15a7bf],
    ["Leopard", 125, 0xff8311],
    ["Pajamas", 160, 0x5278ff],
    ["Champ", 200, 0xf8bf21],
  ],
  [
    ["Classic", 0, 0x14b6da],
    ["Helmet", 45, 0xe72844],
    ["Aviator", 70, 0xffaf1a],
    ["Super pup", 95, 0xff2244],
    ["Tuxedo", 115, 0x151739],
    ["Banana", 155, 0xffdd00],
  ],
];
