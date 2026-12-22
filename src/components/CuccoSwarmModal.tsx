import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { X, Trophy, Play, RotateCcw } from 'lucide-react'
import { CuccoSvg } from './CuccoSvg'
import { sound } from '../utils/sound'

interface CuccoSwarmModalProps {
  wins: number
  onWin: () => void
  onClose: () => void
}

interface AngryCucco {
  id: number
  x: number
  y: number
  vx: number
  vy: number
}

const SURVIVE_SECONDS = 15

export function CuccoSwarmModal({ wins, onWin, onClose }: CuccoSwarmModalProps) {
  const [playing, setPlaying] = useState(false)
  const [won, setWon] = useState(false)
  const [failed, setFailed] = useState(false)
  const [timeLeft, setTimeLeft] = useState(SURVIVE_SECONDS)
  const [playerPos, setPlayerPos] = useState({ x: 50, y: 55 })
  const [enemies, setEnemies] = useState<AngryCucco[]>([])

  const playerRef = useRef({ x: 50, y: 55 })
  const enemiesRef = useRef<AngryCucco[]>([])
  const playingRef = useRef(false)
  playingRef.current = playing

  const startGame = () => {
    sound.unlock()
    sound.playCuccoCluck()
    playerRef.current = { x: 50, y: 55 }
    enemiesRef.current = []
    setPlayerPos({ x: 50, y: 55 })
    setEnemies([])
    setTimeLeft(SURVIVE_SECONDS)
    setWon(false)
    setFailed(false)
    setPlaying(true)
  }

  // 15s survival countdown
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => {
      setTimeLeft((t) => (t <= 1 ? 0 : t - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [playing])

  // Check win
  useEffect(() => {
    if (!playing || timeLeft > 0) return
    playingRef.current = false
    setPlaying(false)
    setWon(true)
    enemiesRef.current = []
    setEnemies([])
    sound.playChime()
    confetti({
      particleCount: 90,
      spread: 80,
      origin: { y: 0.6 },
    })
    onWin()
  }, [playing, timeLeft, onWin])

  // Spawn angry cuccos from all 4 edges
  useEffect(() => {
    if (!playing) return
    const spawner = setInterval(() => {
      const edge = Math.floor(Math.random() * 4)
      let x = 50
      let y = 50
      let vx = 0
      let vy = 0
      const spd = 1.15 + Math.random() * 0.85

      if (edge === 0) {
        x = Math.random() * 100
        y = -8
        vx = (Math.random() - 0.5) * 1.2
        vy = spd
      } else if (edge === 1) {
        x = 108
        y = Math.random() * 100
        vx = -spd
        vy = (Math.random() - 0.5) * 1.2
      } else if (edge === 2) {
        x = Math.random() * 100
        y = 108
        vx = (Math.random() - 0.5) * 1.2
        vy = -spd
      } else {
        x = -8
        y = Math.random() * 100
        vx = spd
        vy = (Math.random() - 0.5) * 1.2
      }

      enemiesRef.current = [
        ...enemiesRef.current.slice(-14),
        { id: Date.now() + Math.random(), x, y, vx, vy },
      ]
    }, 420)
    return () => clearInterval(spawner)
  }, [playing])

  // 60fps movement & collision loop
  useEffect(() => {
    if (!playing) return
    let rafId = 0
    const step = () => {
      if (!playingRef.current) return
      const next: AngryCucco[] = []

      for (const e of enemiesRef.current) {
        const nx = e.x + e.vx
        const ny = e.y + e.vy
        const dist = Math.hypot(nx - playerRef.current.x, ny - playerRef.current.y)

        if (dist < 10) {
          playingRef.current = false
          setPlaying(false)
          setFailed(true)
          sound.playHitPlayer()
          sound.playCuccoCluck()
          navigator.vibrate?.(70)
          return
        }

        if (nx > -15 && nx < 115 && ny > -15 && ny < 115) {
          next.push({ ...e, x: nx, y: ny })
        }
      }

      enemiesRef.current = next
      setEnemies(next)
      rafId = requestAnimationFrame(step)
    }
    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [playing])

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!playing) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100))
    const y = Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100))
    playerRef.current = { x, y }
    setPlayerPos({ x, y })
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
        className="no-select relative w-full max-w-md overflow-hidden rounded-2xl border-2 border-rose-400/60 bg-gradient-to-b from-[#2b1720] to-[#120b10] p-4 shadow-2xl"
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
          <p className="text-xs font-bold tracking-widest text-rose-400 uppercase">
            CUCCO REVENGE // 15 秒生存戰
          </p>
          <h3 className="mt-1 text-lg font-black text-amber-200">
            閃避暴怒咕咕雞大軍！
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-300">
            手指在框內自由滑動閃避，撐過 15 秒即過關！
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-rose-400/30 bg-[#1a0f14] p-2 text-center text-xs">
          <div>
            <span className="text-slate-400">存活倒數</span>
            <p className="text-lg font-black text-rose-300">{timeLeft}s</p>
          </div>
          <div>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Trophy className="h-3 w-3 text-amber-400" /> 通關次數
            </span>
            <p className="text-lg font-black text-amber-200">{wins} 次</p>
          </div>
        </div>

        {/* Dodge Arena */}
        <div
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          style={{ containerType: 'size' }}
          className="relative mt-3 h-[46svh] min-h-[300px] max-h-[390px] w-full touch-none overflow-hidden rounded-xl border-2 border-rose-500/40 bg-[radial-gradient(circle_at_center,_#2e1822,_#0e080b)]"
        >
          {/* Player Cucco */}
          <div
            style={{
              transform: `translate3d(calc(${playerPos.x}cqw - 50%), calc(${playerPos.y}cqh - 50%), 0)`,
            }}
            className="pointer-events-none absolute left-0 top-0 z-20 will-change-transform"
          >
            <CuccoSvg flapping={playing} className="h-12 w-12" />
          </div>

          {/* Angry Cucco Swarm */}
          {enemies.map((e) => (
            <div
              key={e.id}
              style={{
                transform: `translate3d(calc(${e.x}cqw - 50%), calc(${e.y}cqh - 50%), 0)`,
              }}
              className="pointer-events-none absolute left-0 top-0 z-10 will-change-transform"
            >
              <CuccoSvg
                angry
                flapping
                className={`h-11 w-11 ${e.vx < 0 ? 'scale-x-[-1]' : ''}`}
              />
            </div>
          ))}

          {!playing && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/75 p-4 text-center">
              {won && (
                <p className="mb-2 text-sm font-black text-emerald-300">
                  🎉 成功逃離暴怒咕咕雞大軍！
                </p>
              )}
              {failed && (
                <p className="mb-2 text-sm font-black text-rose-400">
                  💥 被咕咕雞啄到了！（還差 {timeLeft} 秒）
                </p>
              )}
              <button
                type="button"
                onClick={startGame}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-orange-400 px-5 py-2.5 text-sm font-black text-slate-950 shadow-lg"
              >
                {won || failed ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{won || failed ? '再挑戰一次！' : '開始 15 秒生存戰！'}</span>
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
