import { prize } from "./tour.js";
const key = "turbo-bay-garage-v3";
const paints = [
  ["red", "熔岩红", 0, "经典白色双条纹", "#ff302a", "#ffffff"],
  ["mint", "薄荷闪电", 90, "海盐蓝与柠檬黄", "#0ed5ad", "#ffe641"],
  ["violet", "星云紫", 120, "粉色霓虹条纹", "#8839ef", "#ff90df"],
  ["jet", "曜石黑金", 160, "金色车顶条纹", "#222438", "#ffc932"],
  ["pink", "樱花汽水", 110, "奶白色赛车条纹", "#ff69a0", "#fffcda"],
];
const accessories = [
  ["blade", "光刃侧翼", 150, "每次漂移额外回复 8% 氮气", "✧"],
  ["crown", "冠军王冠", 120, "车顶专属金冠", "♛"],
  ["fire", "熔金尾焰", 90, "氮气喷射换成橙金色", "ϟ"],
];
const upgrades = [
  ["engine", "极速引擎", [160, 300, 480], "每级基础速度 +4.3 km/h", "»"],
  ["tank", "高效氮气", [130, 260, 440], "每级降低 8% 氮气消耗", "ϟ"],
  ["guard", "起步护盾", [210, 410], "每级开局多一层护盾", "⬡"],
];
const groups = [paints, accessories, upgrades];
export const save = {
  points: 150,
  owned: ["red"],
  paint: "red",
  blade: false,
  crown: false,
  fire: false,
  engine: 0,
  tank: 0,
  guard: 0,
  last: -1,
  tour: [],
  field: 12,
  races: 0,
};
let persistent = true;
try {
  const d = JSON.parse(localStorage.getItem(key));
  if (
    d &&
    Array.isArray(d.owned) &&
    paints.some((p) => p[0] === d.paint) &&
    Number.isSafeInteger(d.points)
  )
    Object.assign(save, d);
  if (![8, 12, 20].includes(save.field)) save.field = 12;
  if (!Number.isInteger(save.last) || save.last < -1 || save.last > 11)
    save.last = -1;
  if (Array.isArray(save.tour))
    save.tour = [
      ...new Set(
        save.tour.filter((v) => Number.isInteger(v) && v >= 0 && v < 12),
      ),
    ];
  for (const [k, , costs] of upgrades)
    if (!Number.isInteger(save[k]) || save[k] < 0 || save[k] > costs.length)
      save[k] = 0;
  if (!Array.isArray(save.tour) || save.tour.length >= 12) save.tour = [];
} catch {
  persistent = false;
}
export function store() {
  try {
    localStorage.setItem(key, JSON.stringify(save));
  } catch {
    persistent = false;
  }
  document.getElementById("balance").textContent = save.points + " 积分";
}
export function specs(state = save) {
  const p = paints.find((p) => p[0] === state.paint);
  return {
    color: parseInt(p[4].slice(1), 16),
    stripe: parseInt(p[5].slice(1), 16),
    blade: state.blade,
    crown: state.crown,
    fire: state.fire ? 0xff8a17 : null,
  };
}
export function award(r, position, count) {
  save.races++;
  const points =
    prize(position, count) +
    r.bonus +
    r.rings * 2 +
    Math.min(10, r.passes) * 4 +
    Math.min(10, r.drifts) * 3;
  save.points += points;
  store();
  return points;
}
export function garage(preview, leave, chime) {
  const root = document.getElementById("garage");
  let tab = 0,
    index = paints.findIndex((p) => p[0] === save.paint);
  root.hidden = false;
  function render(changed = false) {
    const [id, label, price, desc] = groups[tab][index],
      level = save[id];
    const owned = save.owned.includes(id),
      applied = tab === 0 ? save.paint === id : tab === 1 ? level : false;
    const cost = tab === 2 ? price[level] : owned ? 0 : price;
    const state = { ...save };
    if (tab === 0) state.paint = id;
    if (tab === 1 && !changed) state[id] = true;
    preview(specs(state));
    const action =
      tab === 2
        ? cost
          ? "升级"
          : "已满级"
        : applied
          ? tab === 1
            ? "卸下"
            : "已装备"
          : owned
            ? "装备"
            : "购买并装备";
    const disabled =
      (tab === 0 && applied) || cost === undefined || cost > save.points;
    root.innerHTML =
      '<div class="shopHead"><button id="back">‹ 返回</button><strong>改装商店</strong><span>' +
      save.points +
      ' 积分</span></div><section class="shelf"><nav>' +
      ["车漆", "装饰", "性能"]
        .map(
          (v, i) =>
            '<button class="' +
            (i === tab ? "chosen" : "") +
            '" data-tab="' +
            i +
            '">' +
            v +
            "</button>",
        )
        .join("") +
      '</nav><div class="items">' +
      groups[tab]
        .map(([item, name, amount, tip, swatch, stripe], i) => {
          const mark =
            tab === 2
              ? "Lv." + save[item]
              : (tab ? save[item] : save.paint === item)
                ? "装备中"
                : save.owned.includes(item)
                  ? "已拥有"
                  : amount + " 分";
          return (
            '<button class="item ' +
            (i === index ? "chosen" : "") +
            '" data-item="' +
            i +
            '">' +
            (tab === 0
              ? '<i style="background:linear-gradient(110deg,' +
                swatch +
                " 42%," +
                stripe +
                " 42% 58%," +
                swatch +
                ' 58%)"></i>'
              : "<b>" + swatch + "</b>") +
            name +
            "<small>" +
            mark +
            "</small></button>"
          );
        })
        .join("") +
      '</div><div class="itemdesc"><strong>' +
      label +
      (tab === 2 ? "　" + level + "/" + price.length : "") +
      "</strong>　" +
      desc +
      '</div><button id="buy" class="primary" ' +
      (disabled ? "disabled" : "") +
      ">" +
      (cost > save.points
        ? "还差 " + (cost - save.points) + " 积分"
        : action + (cost ? " · " + cost + " 分" : "")) +
      "</button>" +
      (!persistent ? "<small>浏览器未开放存储，进度仅本次有效</small>" : "") +
      "</section>";
    root.querySelectorAll("[data-tab]").forEach(
      (b) =>
        (b.onclick = () => {
          tab = +b.dataset.tab;
          index = 0;
          render();
        }),
    );
    root.querySelectorAll("[data-item]").forEach(
      (b) =>
        (b.onclick = () => {
          index = +b.dataset.item;
          render();
        }),
    );
    root.querySelector("#back").onclick = leave;
    root.querySelector("#buy").onclick = () => {
      if (disabled) return;
      save.points -= cost;
      if (tab === 2) save[id]++;
      else {
        if (!owned) save.owned.push(id);
        if (tab === 0) save.paint = id;
        else save[id] = !save[id];
      }
      chime();
      store();
      render(true);
    };
  }
  render();
}
