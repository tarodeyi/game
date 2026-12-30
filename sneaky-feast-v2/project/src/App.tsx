import './previewCapture'
import { Game } from './Game'
import {
  useGameInit,
  useAssetLoader,
  buildAssetManifest,
  AppContainer,
  GameView,
  SplashScreen,
  BasicLoading,
  BasicTimeoutDialog,
} from '@seedleap/loopit-runtime'
import type { GameInitConfig, AssetRef } from '@seedleap/loopit-runtime'
import declaration from '@/assets_declaration.json'

// Language rule: player-facing copy follows the game-language policy in AGENTS.md — en-US by default,
// or the language(s) the creator explicitly requests. The conversation language alone does not choose it.

// NOTE: the render entry (createRoot + providers) lives in src/main.tsx and is
// TEMPLATE-OWNED — never re-add mounting code here. This file must keep
// `export default App`.

const GAME_INIT_CONFIG: GameInitConfig = {
  // Default: direct entry. Gameplay should start as soon as the playable is
  // visible and critical assets are ready.
  // Switch to autoStart:false only when the user explicitly requested
  // opening/ready/start/cover/menu UI or a pre-game choice.
  // In that case, put the first visible action inside
  // <SplashScreen><BasicStartScreen custom> and call startGame() from it.
  autoStart: true,
}

// MANIFEST is built from assets_declaration.json via buildAssetManifest — the
// ONLY supported way. Never hand-construct the manifest object (e.g.
// `{ assets: { music: { bgm: { src } } } }`) — that shape is wrong and won't
// typecheck; buildAssetManifest produces the correct `Record<string,string>`
// assets map and drops not-yet-usable refs for you.
//
// Fill ASSET_REFS with the runtime assets your game loads. Rules:
//   • Must be statically-enumerable `{ type: 'literal', id: 'literal' }` object
//     literals — no spreads / .map / conditionals / makeRef(). The `AssetRef[]`
//     annotation is REQUIRED so `type` narrows to RuntimeAssetType (a bare
//     `[{ type: 'music', id }]` widens `type` to `string` and fails to compile).
//   • Only runtime types: image | sprite | video | music | sound_effect | tts.
//     `character` / `style` are declaration-time only — reference the resulting
//     image/sprite instead. Follow the selected capability Skill for any 3D model
//     loading; this manifest does not load model3d entries.
//   • critical defaults to visual-first; do NOT add audio to critical. Put BGM
//     in autoPlay instead.
//
const ASSET_REFS: AssetRef[] = [
  // { type: 'image', id: 'bg_main' },
  // { type: 'music', id: 'bgm_main' },
  // { type: 'sound_effect', id: 'sfx_click' },
]
const MANIFEST = buildAssetManifest({
  declaration,
  refs: ASSET_REFS,
  // autoPlay is audio-only, e.g. autoPlay: [{ type: 'music', id: 'bgm_main' }]
  autoPlay: [],
})

// App — top-level handles init + container orchestration; game logic lives in Game.tsx
export default function App() {
  useGameInit(GAME_INIT_CONFIG)
  const loaderStates = useAssetLoader(MANIFEST)

  return (
    <AppContainer>
      {/*
        <GameView> is the gameplay layer. With the default autoStart:true it paints after
        critical assets are ready. If you switch to autoStart:false for requested pre-start UI,
        put the start button, cover, menu, level/character select, tutorial, or permission prompt
        as a SIBLING of <GameView>, inside <SplashScreen><BasicStartScreen custom>.
        Putting that UI inside <GameView> makes it unreachable before start.
      */}
      <GameView>
        <Game />
      </GameView>
      <SplashScreen>
        <BasicLoading custom>
          <div className="flex h-full w-full items-center justify-center text-sm text-neutral-500">
            Sneaky Feast — {Math.round(loaderStates.progress * 100)}%
          </div>
        </BasicLoading>
        <BasicTimeoutDialog custom>
          <div className="flex h-full w-full items-center justify-center text-sm text-neutral-500">
            Still cooking! Please refresh to retry.
          </div>
        </BasicTimeoutDialog>
      </SplashScreen>
    </AppContainer>
  )
}
