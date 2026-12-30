/// <reference types="@react-three/fiber" />

// Brings React Three Fiber's global `JSX.IntrinsicElements` augmentation into the
// project. Without it, raw three.js / drei children of `<GameCanvas3D>` — e.g.
// `<group>`, `<mesh>`, `<directionalLight>`, `<pointLight>`, `<gridHelper>`,
// `<boxGeometry>` — fail typecheck with TS2339 ("Property 'directionalLight'
// does not exist on type 'JSX.IntrinsicElements'").
//
// Why it's needed: R3F's intrinsic-element types are applied as a side effect of
// importing `@react-three/fiber`. App/Game code imports the scene3d primitives
// from `@seedleap/loopit-runtime/scene3d` (never `@react-three/fiber` directly),
// so that side-effect augmentation never loads — yet the scene3d skill documents
// "mix raw three.js as children" / "light yourself with raw lights as children"
// as a supported escape hatch. This reference makes that documented capability
// actually compile.
//
// This only enables the JSX *types*. The dangerous raw-R3F hooks (`useFrame`,
// `useGLTF`) stay ESLint-blocked — use `useSceneFrame` / `<Character3D>` /
// `<Model3D>` instead. Template-owned; do not delete.
