import * as T from "three";
import { place } from "./course.js";
import { tracks } from "./tour.js";
import { objectModel } from "./models.js";

// Reuse one pool, keeping the windscreen clear in the middle.
export function effects(scene) {
  const root = new T.Group();
  scene.add(root);
  const flecks = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial(),
    120,
  );
  flecks.frustumCulled = false;
  root.add(flecks);
  const matrix = new T.Object3D();
  const warning = new T.MeshBasicMaterial({
    transparent: true,
    color: 0xff3425,
    opacity: 0.52,
    depthWrite: false,
  });
  const strips = Array.from({ length: 24 }, () => {
    const mesh = new T.Mesh(new T.BoxGeometry(3.58, 0.04, 3.06), warning);
    root.add(mesh);
    return mesh;
  });
  const front = new T.Group();
  root.add(front);
  let lastTheme = -1;
  function paint(r, t, theme, event, low) {
    root.visible = true;
    if (theme !== lastTheme) {
      lastTheme = theme;
      flecks.material.color.set(
        [
          0xafffff, 0xffc55a, 0xffffff, 0x63eeff, 0xff7431, 0xc0ff4b, 0xffcf45,
          0xffffff, 0x6fffc9, 0xffec9f, 0xbdaaff, 0xf6fc80,
        ][theme],
      );
      for (const g of front.children) g.children[0].geometry.dispose();
      front.clear();
      const k = [3, 3, 0, 1, 0, 1, 0, 0, 3, 0, 0, 3][theme];
      for (let j = 0; j < 2; j++) front.add(objectModel(theme, k));
    }
    const alert = event && t >= event.start + 2.6;
    const n = (low ? 15 : 40) * (alert ? 3 : 1);
    flecks.count = n;
    for (let i = 0; i < n; i++) {
      const u = (i * 0.618 + t * (0.17 + (i % 5) * 0.014)) % 1;
      const s = r.s + ((i * 13.7) % 53) - 2,
        side = i % 2 ? -1 : 1;
      const x =
        r.x + side * (3.7 + ((i * 13.51) % 15)) + Math.sin(7 * u + i) * 1.6;
      place(matrix, x, s, (theme === 4 ? u : 1 - u) * 12);
      matrix.scale.setScalar((alert ? 0.14 : 0.067) * (1 + (i % 4) * 0.25));
      matrix.updateMatrix();
      flecks.setMatrixAt(i, matrix.matrix);
    }
    flecks.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < strips.length; i++) {
      const m = strips[i];
      m.visible = !!event;
      if (event)
        place(
          m,
          tracks[event.lanes[i % 2]],
          r.s - 2 + Math.floor(i / 2) * 3,
          0.105,
        );
    }
    warning.opacity = alert ? 0.42 : 0.26 + 0.13 * Math.sin(t * 12);
    front.visible = !!event;
    if (event)
      front.children.forEach((obj, i) => {
        const u = Math.max(0, event.start + 2.6 - t);
        const distance =
          u > 0 ? 6 + r.speed * u : 6 + 1.3 * Math.sin(3 * t + i);
        place(
          obj,
          tracks[event.lanes[i]],
          r.s + distance,
          alert ? 0.08 : Math.min(3, u * 1.4),
        );
        obj.scale.setScalar(1.24 + 0.07 * Math.sin(t * 6 + i));
      });
  }
  return {
    paint,
    hide() {
      root.visible = false;
    },
  };
}
