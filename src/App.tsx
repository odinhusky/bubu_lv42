import { lazy, Suspense, useEffect, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { QuestIntroStage } from './components/QuestIntroStage'
import { sound } from './utils/sound'

const BattleStage = lazy(() =>
  import('./components/BattleStage').then((m) => ({ default: m.BattleStage }))
)
const LevelUpStage = lazy(() =>
  import('./components/LevelUpStage').then((m) => ({ default: m.LevelUpStage }))
)
const ChestStage = lazy(() =>
  import('./components/ChestStage').then((m) => ({ default: m.ChestStage }))
)
const HeroCardHub = lazy(() =>
  import('./components/HeroCardHub').then((m) => ({ default: m.HeroCardHub }))
)
const DragonBallModal = lazy(() =>
  import('./components/DragonBallModal').then((m) => ({ default: m.DragonBallModal }))
)
const RowletModal = lazy(() =>
  import('./components/RowletModal').then((m) => ({ default: m.RowletModal }))
)
const BirthdayLetterModal = lazy(() =>
  import('./components/BirthdayLetterModal').then((m) => ({ default: m.BirthdayLetterModal }))
)
const CuccoGlideModal = lazy(() =>
  import('./components/CuccoGlideModal').then((m) => ({ default: m.CuccoGlideModal }))
)
const CuccoSwarmModal = lazy(() =>
  import('./components/CuccoSwarmModal').then((m) => ({ default: m.CuccoSwarmModal }))
)

type Stage = 'intro' | 'battle' | 'levelup' | 'chest' | 'hub'
type ModalType = 'dragonball' | 'rowlet' | 'cucco_glide' | 'cucco_swarm' | 'letter' | null

const STORAGE_KEYS = {
  COMPLETED: 'bubu_lv42_completed',
  AVATAR: 'bubu_lv42_avatar',
  DRAGON_BALL: 'bubu_lv42_dragonball_redeemed',
  ROWLET_HIGH: 'bubu_lv42_rowlet_highscore',
  CUCCO_GLIDE_HIGH: 'bubu_lv42_cucco_glide_high',
  CUCCO_SWARM_WINS: 'bubu_lv42_cucco_swarm_wins',
  REPLAY_COUNT: 'bubu_lv42_replay_count',
}

export function App() {
  const [stage, setStage] = useState<Stage>(() =>
    localStorage.getItem(STORAGE_KEYS.COMPLETED) === 'true' ? 'hub' : 'intro'
  )
  const [muted, setMuted] = useState(false)
  const [hasOpenedChest, setHasOpenedChest] = useState<boolean>(
    () => localStorage.getItem(STORAGE_KEYS.COMPLETED) === 'true'
  )
  const [activeModal, setActiveModal] = useState<ModalType>(null)

  const [avatarUrl, setAvatarUrl] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_KEYS.AVATAR)
  )
  const [dragonBallRedeemed, setDragonBallRedeemed] = useState<boolean>(
    () => localStorage.getItem(STORAGE_KEYS.DRAGON_BALL) === 'true'
  )
  const [rowletHighScore, setRowletHighScore] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ROWLET_HIGH)
    return saved ? Number(saved) || 0 : 0
  })
  const [cuccoGlideHigh, setCuccoGlideHigh] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CUCCO_GLIDE_HIGH)
    return saved ? Number(saved) || 0 : 0
  })
  const [cuccoSwarmWins, setCuccoSwarmWins] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CUCCO_SWARM_WINS)
    return saved ? Number(saved) || 0 : 0
  })
  const [replayCount, setReplayCount] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.REPLAY_COUNT)
    return saved ? Math.min(17, Number(saved) || 0) : 0
  })

  useEffect(() => {
    sound.unlock()
    sound.setBgmMode(stage === 'intro' ? 'intro' : stage === 'battle' ? 'battle' : 'adventure')
  }, [stage])

  const toggleMute = () => {
    const next = !muted
    sound.setMuted(next)
    setMuted(next)
  }

  const handleChestOpened = () => {
    localStorage.setItem(STORAGE_KEYS.COMPLETED, 'true')
    setHasOpenedChest(true)
    setStage('hub')
  }

  const handleAvatarChange = (dataUrl: string) => {
    localStorage.setItem(STORAGE_KEYS.AVATAR, dataUrl)
    setAvatarUrl(dataUrl)
  }

  const handleRedeemDragonBall = () => {
    localStorage.setItem(STORAGE_KEYS.DRAGON_BALL, 'true')
    setDragonBallRedeemed(true)
  }

  const handleUpdateHighScore = (score: number) => {
    if (score > rowletHighScore) {
      localStorage.setItem(STORAGE_KEYS.ROWLET_HIGH, String(score))
      setRowletHighScore(score)
    }
  }

  const handleUpdateCuccoGlideHigh = (score: number) => {
    if (score > cuccoGlideHigh) {
      localStorage.setItem(STORAGE_KEYS.CUCCO_GLIDE_HIGH, String(score))
      setCuccoGlideHigh(score)
    }
  }

  const handleWinCuccoSwarm = () => {
    const next = cuccoSwarmWins + 1
    localStorage.setItem(STORAGE_KEYS.CUCCO_SWARM_WINS, String(next))
    setCuccoSwarmWins(next)
  }

  const handleReplay = () => {
    const nextReplay = Math.min(17, replayCount + 1)
    localStorage.setItem(STORAGE_KEYS.REPLAY_COUNT, String(nextReplay))
    setReplayCount(nextReplay)
    setStage('intro')
  }

  return (
    <div className="relative min-h-[100svh] bg-[radial-gradient(ellipse_at_top,_#152838_0%,_#0b131b_70%)]">
      {/* Subtle Top-Right Audio Toggle */}
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation()
          toggleMute()
        }}
        aria-label={muted ? '開啟音效' : '靜音'}
        className="fixed right-3 top-3 z-40 rounded-full border border-amber-400/30 bg-[#0e1924]/85 p-2 text-amber-200 shadow-md backdrop-blur-sm hover:border-amber-300"
      >
        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>

      <Suspense
        fallback={
          <div className="flex min-h-[100svh] items-center justify-center text-sm font-bold tracking-widest text-amber-200">
            載入海拉魯冒險中...
          </div>
        }
      >
        {stage === 'intro' && <QuestIntroStage onAccept={() => setStage('battle')} />}
        {stage === 'battle' && (
          <BattleStage replayCount={replayCount} onVictory={() => setStage('levelup')} />
        )}
        {stage === 'levelup' && (
          <LevelUpStage
            alreadyOpened={hasOpenedChest}
            onNext={() => setStage(hasOpenedChest ? 'hub' : 'chest')}
          />
        )}
        {stage === 'chest' && <ChestStage onOpened={handleChestOpened} />}
        {stage === 'hub' && (
          <HeroCardHub
            avatarUrl={avatarUrl}
            dragonBallRedeemed={dragonBallRedeemed}
            rowletHighScore={rowletHighScore}
            onAvatarChange={handleAvatarChange}
            onOpenDragonBall={() => setActiveModal('dragonball')}
            onOpenRowlet={() => setActiveModal('rowlet')}
            onOpenCuccoGlide={() => setActiveModal('cucco_glide')}
            onOpenCuccoSwarm={() => setActiveModal('cucco_swarm')}
            onOpenLetter={() => setActiveModal('letter')}
            cuccoGlideHigh={cuccoGlideHigh}
            cuccoSwarmWins={cuccoSwarmWins}
            onReplay={handleReplay}
          />
        )}

        {activeModal === 'dragonball' && (
          <DragonBallModal
            redeemed={dragonBallRedeemed}
            onRedeem={handleRedeemDragonBall}
            onClose={() => setActiveModal(null)}
          />
        )}

        {activeModal === 'rowlet' && (
          <RowletModal
            highScore={rowletHighScore}
            onUpdateHighScore={handleUpdateHighScore}
            onClose={() => setActiveModal(null)}
          />
        )}

        {activeModal === 'cucco_glide' && (
          <CuccoGlideModal
            highScore={cuccoGlideHigh}
            onUpdateHighScore={handleUpdateCuccoGlideHigh}
            onClose={() => setActiveModal(null)}
          />
        )}

        {activeModal === 'cucco_swarm' && (
          <CuccoSwarmModal
            wins={cuccoSwarmWins}
            onWin={handleWinCuccoSwarm}
            onClose={() => setActiveModal(null)}
          />
        )}

        {activeModal === 'letter' && (
          <BirthdayLetterModal onClose={() => setActiveModal(null)} />
        )}
      </Suspense>
    </div>
  )
}

export default App
