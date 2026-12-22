import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { X, Trophy, Play, RotateCcw } from 'lucide-react'
import { CuccoSvg } from './CuccoSvg'
import { sound } from '../utils/sound'

interface CuccoGlideModalProps {
  highScore: number
  onUpdateHighScore: (score: number) => void
  onClose: () => void
}

type SkyObjKind = 'rupee' | 'heart' | 'crow'

interface SkyObj {
  id: number
  kind: SkyObjKind
  x: number // %
  y: number // %
  speed: number
}

const MAX_FLAP_ANGER = 7

export function CuccoGlideModal({
  highScore,
  onUpdateHighScore,
  onClose,
}: CuccoGlideModalProps) {
  const [playing, setPlaying] = useState(false)
  const [finished, setFinished] = useState(false)
  const [cuccoRevenge, setCuccoRevenge] = useState(false)
  const [showGameOver, setShowGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [flapCount, setFlapCount] = useState(0)
  const [playerY, setPlayerY] = useState(45) // %
  const [holding, setHolding] = useState(false)
  const [objs, setObjs] = useState<SkyObj[]>([])

  const holdingRef = useRef(false)
  holdingRef.current = holding
  const playerYRef = useRef(45)
  const velYRef = useRef(0)
  const scoreRef = useRef(0)
  const objsRef = useRef<SkyObj[]>([])
  const playingRef = useRef(false)
  playingRef.current = playing

  const endGame = (revenge = false) => {
    playingRef.current = false
    setPlaying(false)
    setHolding(false)
    setFinished(true)
    setCuccoRevenge(revenge)
    if (revenge) {
      sound.playCuccoCluck()
      setShowGameOver(false)
      setTimeout(() => setShowGameOver(true), 1350)
    } else {
      setShowGameOver(true)
    }
    if (scoreRef.current > highScore) {
      onUpdateHighScore(scoreRef.current)
      sound.playChime()
    }
  }

  const startGame = () => {
    sound.unlock()
    sound.playCuccoCluck()
    scoreRef.current = 0
    playerYRef.current = 45
    velYRef.current = 0
    objsRef.current = []
    setScore(0)
    setFlapCount(0)
    setPlayerY(45)
    setObjs([])
    setFinished(false)
    setCuccoRevenge(false)
    setShowGameOver(false)
    setPlaying(true)
  }

  // Spawn rupees (+1), hearts (+2), and crows (game over)
  useEffect(() => {
    if (!playing) return
    const spawner = setInterval(() => {
      const r = Math.random()
      const kind: SkyObjKind = r < 0.55 ? 'rupee' : r < 0.72 ? 'heart' : 'crow'
      objsRef.current = [
        ...objsRef.current.slice(-12),
        {
          id: Date.now() + Math.random(),
          kind,
          x: 106,
          y: 12 + Math.random() * 76,
          speed: 1.05 + Math.random() * 0.65,
        },
      ]
    }, 620)
    return () => clearInterval(spawner)
  }, [playing])

  // 60fps glide physics & collision loop
  useEffect(() => {
    if (!playing) return
    let rafId = 0
    const step = () => {
      if (!playingRef.current) return

      // Hold = gentle glide up; Release = gravity fall
      if (holdingRef.current) {
        velYRef.current = Math.max(-1.05, velYRef.current - 0.14)
      } else {
        velYRef.current = Math.min(1.4, velYRef.current + 0.09)
      }

      playerYRef.current += velYRef.current
      if (playerYRef.current < 8) {
        playerYRef.current = 8
        velYRef.current = 0
      } else if (playerYRef.current > 92) {
        endGame(false)
        return
      }
      setPlayerY(playerYRef.current)

      const next: SkyObj[] = []
      for (const obj of objsRef.current) {
        const nx = obj.x - obj.speed
        const hit = Math.abs(nx - 20) < 9 && Math.abs(obj.y - playerYRef.current) < 11

        if (hit) {
          if (obj.kind === 'crow') {
            sound.playHitPlayer()
            navigator.vibrate?.(60)
            endGame(false)
            return
          } else {
            sound.playPop()
            navigator.vibrate?.(18)
            scoreRef.current += obj.kind === 'heart' ? 2 : 1
            setScore(scoreRef.current)
          }
          continue
        }

        if (nx > -10) next.push({ ...obj, x: nx })
      }

      objsRef.current = next
      setObjs(next)
      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [playing])

  const handlePressStart = () => {
    if (!playing) return
    setHolding(true)
    setFlapCount((c) => {
      const nc = c + 1
      if (nc >= MAX_FLAP_ANGER) {
        endGame(true)
      } else if (nc >= MAX_FLAP_ANGER - 2) {
        sound.playCuccoCluck()
      }
      return nc
    })
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="no-select relative w-full max-w-md overflow-hidden rounded-2xl border-2 border-sky-400/60 bg-gradient-to-b from-[#162d42] to-[#0b1724] p-4 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 z-30 cursor-pointer rounded-full border border-slate-600/60 bg-slate-800/80 p-1.5 text-slate-300 hover:text-white"
          aria-label="關閉"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="pr-8 text-center">
          <p className="text-xs font-bold tracking-widest text-sky-300 uppercase">
            KAKARIKO SKY // 抓雞滑翔
          </p>
          <h3 className="mt-1 text-lg font-black text-amber-200">
            咕咕雞滑翔接寶！
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-300">
            按住滑翔上升、放開下降！點太多次會惹怒雞群喔
          </p>
        </div>

        {/* Score & Cucco Patience */}
        <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-sky-400/30 bg-[#0d1c2b] p-2 text-center text-xs">
          <div>
            <span className="text-slate-400">目前得分</span>
            <p className="text-lg font-black text-emerald-300">{score}</p>
          </div>
          <div>
            <span className="text-slate-400">拍翅次數</span>
            <p className={`text-lg font-black ${flapCount >= 5 ? 'text-rose-400' : 'text-sky-300'}`}>
              {flapCount} / {MAX_FLAP_ANGER}
            </p>
          </div>
          <div>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Trophy className="h-3 w-3 text-amber-400" /> 最高紀錄
            </span>
            <p className="text-lg font-black text-amber-200">{Math.max(highScore, score)}</p>
          </div>
        </div>

        {/* Sky Playfield */}
        <div
          onPointerDown={handlePressStart}
          onPointerUp={() => setHolding(false)}
          onPointerLeave={() => setHolding(false)}
          onPointerCancel={() => setHolding(false)}
          onContextMenu={(e) => e.preventDefault()}
          style={{ containerType: 'size' }}
          className="relative mt-3 h-[46svh] min-h-[300px] max-h-[390px] w-full touch-none overflow-hidden rounded-xl border-2 border-sky-400/40 bg-gradient-to-b from-[#1e4068] via-[#2b5876] to-[#1a332a]"
        >
          {/* Player Holding Cucco */}
          <div
            style={{
              left: '20%',
              transform: `translate3d(-50%, calc(${playerY}cqh - 50%), 0)`,
            }}
            className="pointer-events-none absolute top-0 z-20 will-change-transform"
          >
            <CuccoSvg angry={flapCount >= 5} flapping={holding} className="h-14 w-14" />
          </div>

          {/* Falling/Flying Sky Items */}
          {objs.map((obj) => (
            <div
              key={obj.id}
              style={{
                transform: `translate3d(calc(${obj.x}cqw - 50%), calc(${obj.y}cqh - 50%), 0)`,
              }}
              className="pointer-events-none absolute left-0 top-0 z-10 text-2xl will-change-transform"
            >
              {obj.kind === 'rupee' ? (
                <span className="drop-shadow-[0_0_8px_rgba(74,222,128,0.8)]">💎</span>
              ) : obj.kind === 'heart' ? (
                <span className="drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]">❤️</span>
              ) : (
                <span>🐦‍⬛</span>
              )}
            </div>
          ))}

          {/* Cucco Revenge Squad Easter Egg (sweeps across entire sky above everything!) */}
          {cuccoRevenge && (
            <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
              <motion.div
                initial={{ x: 420 }}
                animate={{ x: -520 }}
                transition={{ duration: 1.45, ease: 'linear' }}
                className="absolute top-[18%] flex items-center gap-3"
              >
                {Array.from({ length: 6 }).map((_, i) => (
                  <CuccoSvg key={i} angry flapping className="h-16 w-16 shrink-0 scale-x-[-1]" />
                ))}
              </motion.div>
              <motion.div
                initial={{ x: 480 }}
                animate={{ x: -520 }}
                transition={{ duration: 1.35, delay: 0.15, ease: 'linear' }}
                className="absolute top-[52%] flex items-center gap-3"
              >
                {Array.from({ length: 6 }).map((_, i) => (
                  <CuccoSvg key={i} angry flapping className="h-16 w-16 shrink-0 scale-x-[-1]" />
                ))}
              </motion.div>
            </div>
          )}

          {/* Start / Game Over Overlay */}
          {!playing && (!finished || showGameOver) && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/70 p-4 text-center">
              {finished && (
                <p className="mb-2 text-sm font-black text-amber-200">
                  {cuccoRevenge
                    ? '🐔 拍太多次惹怒咕咕雞大軍了！！'
                    : `滑翔結束！獲得 ${score} 分`}
                </p>
              )}
              <button
                type="button"
                onClick={startGame}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-teal-400 px-5 py-2.5 text-sm font-black text-slate-950 shadow-lg"
              >
                {finished ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{finished ? '再飛一次！' : '抓緊雞翅起飛！'}</span>
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
