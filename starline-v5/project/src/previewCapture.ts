// Host-owned Lab preview screenshots. Install unchanged as src/previewCapture.ts and
// import it once, first in src/App.tsx: `import './previewCapture'`. Do not edit it,
// call it from game code or build a second screenshot channel.
//
// In an author preview inside Lab, the host page asks for the current picture and
// this module answers with the visible canvases as one PNG. It does nothing anywhere
// else. DOM layers are not part of the picture. When the canvases alone would not
// look like the game on screen, for example under a HUD, a menu or a start screen,
// it reports a failure and the host captures the preview another way.

const WEBGL = /^(webgl2?|experimental-webgl)$/;
const SIDES = ['Top', 'Right', 'Bottom', 'Left'] as const;
// Elements that show something without any styling. A custom element may hide its content from the page.
const DRAWN_TAGS = /^(img|svg|video|iframe|object|embed|input|textarea|select|button|progress|meter)$|-/i;

/** The editors this build may show its canvases to. The platform sets them at build time; the page address cannot add one. */
function trusted(origin: string) {
  const editors: string[] = (import.meta.env.VITE_LOOPIT_PREVIEW_HOSTS ?? '').split(',');
  return editors.some(editor => editor === origin
    || (editor.startsWith('https://*.') && origin.startsWith('https://') && origin.endsWith(editor.slice(9))));
}

const unset = (value: string | undefined) => !value || value === 'none' || value === 'normal';

/** True when a style at most moves or resizes what is inside, which a copy placed at the on-screen box reproduces. */
function plain(style: CSSStyleDeclaration) {
  const matrix = /^matrix\((.+)\)$/.exec(style.transform)?.[1].split(',').map(Number);
  return (unset(style.transform) || (matrix && matrix[0] > 0 && !matrix[1] && !matrix[2] && matrix[3] > 0))
    && [style.rotate, style.filter, style.clipPath, style.maskImage || style.webkitMaskImage, style.mixBlendMode].every(unset)
    && !/-/.test(style.scale ?? '');
}

/** A canvas as the player sees it. Nothing when it is not shown; an error when a plain copy would look different. */
function layer(canvas: HTMLCanvasElement) {
  const box = canvas.getBoundingClientRect();
  const own = getComputedStyle(canvas);
  if (!canvas.width || !canvas.height || !box.width || !box.height || box.right <= 0 || box.bottom <= 0
    || box.left >= window.innerWidth || box.top >= window.innerHeight || own.visibility !== 'visible') return undefined;
  let alpha = 1;
  let copyable = own.objectFit === 'fill'
    && !SIDES.some(side => parseFloat(own[`border${side}Width`]) || parseFloat(own[`padding${side}`]));
  for (let element: Element | null = canvas; element; element = element.parentElement) {
    const style = getComputedStyle(element);
    alpha *= Number(style.opacity);
    if (!plain(style)) copyable = false;
  }
  if (!alpha) return undefined;
  if (!copyable) throw new Error('The page changes how a canvas looks');
  const left = Math.max(box.left, 0), top = Math.max(box.top, 0);
  const right = Math.min(box.right, window.innerWidth), bottom = Math.min(box.bottom, window.innerHeight);
  // The page's own hit testing knows its clipping: a clipped or rounded canvas loses a corner.
  // It works on whole pixels, so test the first and last pixel inside each edge.
  for (const x of [Math.ceil(left), Math.ceil(right) - 1]) {
    for (const y of [Math.ceil(top), Math.ceil(bottom) - 1])
      if (!document.elementsFromPoint(x, y).includes(canvas)) throw new Error('A canvas is partly hidden');
  }
  return { canvas, box, alpha, left, top, right, bottom };
}

type Layer = NonNullable<ReturnType<typeof layer>>;
// Browsers report "transparent", "rgba(0, 0, 0, 0)" or modern "… / 0)" for an empty fill.
// Do not match rgb(…, 0): that trailing zero is a colour channel, not alpha.
const clear = (color: string) => color === 'transparent'
  || /^rgba\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*,\s*0(?:\.0+)?\s*\)$/.test(color)
  || /\/\s*0(?:\.0+)?\s*\)$/.test(color);

/** True when the element or anything inside it draws over a canvas, which a copy of the canvases would lack. */
function covers(element: Element, layers: Layer[], around: Set<Element>): boolean {
  const style = getComputedStyle(element);
  if (style.display === 'none' || !Number(style.opacity)) return false;
  const over = (box: DOMRect) => layers.some(shown => {
    const left = Math.max(box.left, shown.left), right = Math.min(box.right, shown.right);
    const top = Math.max(box.top, shown.top), bottom = Math.min(box.bottom, shown.bottom);
    if (right - left < 2 || bottom - top < 2) return false;
    // What surrounds a canvas hit-tests below it, even when its text is drawn above.
    if (around.has(element)) return true;
    // Hit testing skips elements that ignore the pointer, as a HUD often does. Unless it proves
    // that the canvas is on top, the element counts as drawn over it.
    const stack = document.elementsFromPoint(Math.floor((left + right) / 2), Math.floor((top + bottom) / 2));
    const upper = stack.indexOf(element), lower = stack.indexOf(shown.canvas);
    return upper < 0 || lower < 0 || upper < lower;
  });
  if (element.tagName !== 'CANVAS' && style.visibility === 'visible') {
    for (const node of element.childNodes) {
      if (node.nodeName !== '#text' || !node.textContent?.trim()) continue;
      const text = document.createRange();
      text.selectNodeContents(node);
      if (over(text.getBoundingClientRect())) return true;
    }
    const generated = ['::before', '::after'].some(part => !unset(getComputedStyle(element, part).content));
    // What surrounds a canvas draws its own box below it.
    const box = !around.has(element) && (DRAWN_TAGS.test(element.tagName) || !clear(style.backgroundColor)
      || ![style.backgroundImage, style.boxShadow, style.backdropFilter].every(unset)
      || SIDES.some(side => parseFloat(style[`border${side}Width`])));
    if ((generated || box) && over(element.getBoundingClientRect())) return true;
  }
  return [...element.children, ...(element.shadowRoot?.children ?? [])].some(child => covers(child, layers, around));
}

function capture() {
  const layers = Array.from(document.querySelectorAll('canvas'), layer).filter(shown => shown);
  if (!layers.length) throw new Error('No canvas is visible');
  const around = new Set<Element>();
  for (const { canvas } of layers) {
    for (let element = canvas.parentElement; element; element = element.parentElement) around.add(element);
  }
  if (covers(document.documentElement, layers, around)) throw new Error('The page draws over a canvas');
  // Canvases are drawn in page order, so overlapping ones must be stacked in that order on the page.
  for (const [index, lower] of layers.entries()) {
    for (const upper of layers.slice(index + 1)) {
      const left = Math.max(lower.left, upper.left), right = Math.min(lower.right, upper.right);
      const top = Math.max(lower.top, upper.top), bottom = Math.min(lower.bottom, upper.bottom);
      // A thinner overlap has no whole pixel to test and is too small to notice.
      if (right - left < 2 || bottom - top < 2) continue;
      const stack = document.elementsFromPoint(Math.floor((left + right) / 2), Math.floor((top + bottom) / 2));
      const above = stack.indexOf(upper.canvas), below = stack.indexOf(lower.canvas);
      if (above < 0 || below < 0 || above > below) throw new Error('The page stacks canvases in another order');
    }
  }
  const left = Math.min(...layers.map(shown => shown.left)), top = Math.min(...layers.map(shown => shown.top));
  const right = Math.max(...layers.map(shown => shown.right)), bottom = Math.max(...layers.map(shown => shown.bottom));
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const picture = document.createElement('canvas');
  picture.width = Math.round((right - left) * scale);
  picture.height = Math.round((bottom - top) * scale);
  const context = picture.getContext('2d');
  if (!context) throw new Error('2D canvas is unavailable');
  context.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
  for (const { canvas, box, alpha } of layers) {
    context.globalAlpha = alpha;
    context.drawImage(canvas, box.left, box.top, box.width, box.height);
  }
  // A mostly empty picture means the canvas is an effect layer over a DOM game.
  const pixels = context.getImageData(0, 0, picture.width, picture.height).data;
  let empty = 0;
  for (let index = 3; index < pixels.length; index += 4) if (pixels[index] === 0) empty++;
  if (empty * 8 > pixels.length) throw new Error('The canvases do not show the game');
  return picture.toDataURL('image/png');
}

function start() {
  const query = new URLSearchParams(window.location.search);
  // The address only names the editor. Whether it may read the picture is decided by the build.
  const host = query.get('loopit_preview_host');
  if (window.parent === window || query.get('loopit_preview') !== 'draft' || !host
    || new URL(host).origin !== host || !trusted(host)) return;
  // Known only to the editor page that this load announced itself to.
  const session = crypto.randomUUID();

  // WebGL drops each frame once it is shown. Keep it, so a capture between frames is not blank.
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: object) {
    const settings = WEBGL.test(type) ? { ...options, preserveDrawingBuffer: true } : options;
    return Reflect.apply(getContext, this, [type, settings]);
  } as typeof getContext;

  window.addEventListener('message', event => {
    if (event.source !== window.parent || event.origin !== host) return;
    const { type, protocol, requestId } = event.data ?? {};
    if (type !== 'loopit:preview-capture:request' || protocol !== 1 || event.data.session !== session
      || typeof requestId !== 'string') return;
    const reply = { type: 'loopit:preview-capture:response', protocol: 1, requestId };
    try {
      window.parent.postMessage({ ...reply, image: capture() }, host);
    } catch {
      window.parent.postMessage({ ...reply, error: 'CAPTURE_FAILED' }, host);
    }
  });
  // The browser delivers this only if the page around the game really is that editor.
  window.parent.postMessage({ type: 'loopit:preview-capture:ready', protocol: 1, session }, host);
}

// A preview that cannot be captured must still run the game.
try {
  if (typeof window !== 'undefined') start();
} catch {
  // The host falls back to its own capture.
}
