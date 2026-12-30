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
import declaration from '@/assets_declaration.json'
const manifest = buildAssetManifest({ declaration, refs: [], autoPlay: [] })
const init = { autoStart: true }
export default function App() {
  useGameInit(init)
  useAssetLoader(manifest)
  return (
    <AppContainer>
      <GameView>
        <Game />
      </GameView>
      <SplashScreen>
        <BasicLoading custom>
          <div className="loading">Baking the cake…</div>
        </BasicLoading>
        <BasicTimeoutDialog custom>
          <div className="loading">Please reload to play.</div>
        </BasicTimeoutDialog>
      </SplashScreen>
    </AppContainer>
  )
}
