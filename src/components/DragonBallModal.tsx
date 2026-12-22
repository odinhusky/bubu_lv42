import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { X, Play, RotateCcw, CheckCircle2, Sparkles } from 'lucide-react'
import dragonBallImg from '../assets/dragon_ball.jpg'
import { sound } from '../utils/sound'

interface DragonBallModalProps {
  redeemed: boolean
  onRedeem: () => void
  onClose: () => void
}

type ItemKind = 'ball' | 'senzu' | 'bomb'

interface FallingItem {
  id: number
  kind: ItemKind
  x: number
  y: number
  speed: number
  stars: number
}

const TARGET_BALLS = 7
const INITIAL_SECONDS = 20

export function DragonBallModal({ redeemed, onRedeem, onClose }: DragonBallModalProps) {
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [ballsCaught, setBallsCaught] = useState(0)
  const [timeLeft, setTimeLeft] = useState(INITIAL_SECONDS)
  const [catcherX, setCatcherX] = useState(50)
  const [items, setItems] = useState<FallingItem[]>([])
  const [feedback, setFeedback] = useState<string | null>(null)

  const catcherXRef = useRef(50)
  catcherXRef.current = catcherX
  const ballsRef = useRef(0)
  const itemsRef = useRef<FallingItem[]>([])
  const playingRef = useRef(false)
  playingRef.current = playing

  const startGame = () => {
    if (redeemed) return
    sound.unlock()
    sound.playPop()
    ballsRef.current = 0
    itemsRef.current = []
    setBallsCaught(0)
    setTimeLeft(INITIAL_SECONDS)
    setItems([])
    setFailed(false)
    setFeedback(null)
    setPlaying(true)
  }

  // Countdown timer
  useEffect(() => {
    if (!playing) return
    if (timeLeft <= 0) {
      setPlaying(false)
      itemsRef.current = []
      setItems([])
      if (ballsRef.current < TARGET_BALLS) {
        setFailed(true)
      }
      return
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [playing, timeLeft])

  // Spawn falling Dragon Balls, Senzu Beans (+3s), and Bombs (-1)
  useEffect(() => {
    if (!playing) return
    const spawner = setInterval(() => {
      const r = Math.random()
      const kind: ItemKind = r < 0.62 ? 'ball' : r < 0.78 ? 'senzu' : 'bomb'
      const newItem: FallingItem = {
        id: Date.now() + Math.random(),
        kind,
        x: 10 + Math.random() * 80,
        y: -6,
        speed: 1.15 + Math.random() * 0.85,
        stars: 1 + Math.floor(Math.random() * 7),
      }
      itemsRef.current = [...itemsRef.current.slice(-14), newItem]
    }, 500)
    return () => clearInterval(spawner)
  }, [playing])

  // Pure 60fps loop using itemsRef (never double-fires inside React state updaters!)
  useEffect(() => {
    if (!playing) return
    let rafId = 0

    const step = () => {
      if (!playingRef.current) return
      const next: FallingItem[] = []

      for (const item of itemsRef.current) {
        const ny = item.y + item.speed
        const hitCatcher =
          ny >= 80 && ny <= 94 && Math.abs(item.x - catcherXRef.current) < 15

        if (hitCatcher) {
          if (item.kind === 'ball') {
            sound.playPop()
            navigator.vibrate?.(20)
            ballsRef.current += 1
            setBallsCaught(ballsRef.current)
            setFeedback(`🟠 接住龍珠 (${ballsRef.current}/${TARGET_BALLS})！`)

            if (ballsRef.current >= TARGET_BALLS) {
              playingRef.current = false
              setPlaying(false)
              itemsRef.current = []
              setItems([])
              sound.playChestOpen()
              confetti({
                particleCount: 100,
                spread: 80,
                origin: { y: 0.6 },
                colors: ['#f97316', '#fbbf24', '#ef4444', '#ffffff'],
              })
              onRedeem()
              return
            }
          } else if (item.kind === 'senzu') {
            sound.playChime()
            setFeedback('🫘 吃到仙豆 +3 秒！')
            setTimeLeft((t) => t + 3)
          } else {
            sound.playHitPlayer()
            navigator.vibrate?.(50)
            ballsRef.current = Math.max(0, ballsRef.current - 1)
            setBallsCaught(ballsRef.current)
            setFeedback('💣 邪惡宵夜炸彈 -1 顆！')
          }
          continue
        }

        if (ny < 104) {
          next.push({ ...item, y: ny })
        }
      }

      itemsRef.current = next
      setItems(next)
      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [playing, onRedeem])

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!playing) return
    const rect = e.currentTarget.getBoundingClientRect()
    const pct = ((e.clientX - rect.left) / rect.width) * 100
    setCatcherX(Math.max(10, Math.min(90, pct)))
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
        className="no-select relative w-full max-w-md rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-[#162436] to-[#0c141e] p-4 shadow-2xl"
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
          <p className="text-xs font-bold tracking-widest text-orange-400 uppercase">
            DRAGON BALL // 20 秒接龍珠挑戰
          </p>
          <h3 className="mt-1 text-lg font-black text-amber-200">
            收集 7 顆龍珠召喚神龍！
          </h3>
          {!redeemed && (
            <p className="mt-0.5 text-[11px] text-slate-300">
              🟠 龍珠 +1｜🫘 仙豆 +3秒｜💣 宵夜炸彈 -1（過關後不可重玩）
            </p>
          )}
        </div>

        {redeemed ? (
          <motion.div
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mt-4 rounded-xl border-2 border-amber-400/80 bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-slate-900 p-4 text-center"
          >
            <img
              src={dragonBallImg}
              alt="龍珠"
              className="mx-auto mb-2 h-14 w-14 rounded-full border border-amber-300 object-cover"
            />
            <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>已接滿 7 顆龍珠・挑戰完成</span>
            </div>
            <h4 className="mt-2 text-xl font-black text-amber-200">
              🎁 專屬按摩 30 分鐘券
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              指定部位深度放鬆（搭配「妖精舒緩秘油」效果更佳），
              <br />
              請向身旁的老公出示此畫面立即兌換！
            </p>
            <div className="mt-3 flex items-center justify-center gap-1 text-[11px] text-amber-300/80">
              <Sparkles className="h-3.5 w-3.5" />
              <span>（本挑戰已鎖定，不可重複遊玩）</span>
            </div>
          </motion.div>
        ) : (
          <>
            <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-amber-500/30 bg-[#0d1724] p-2 text-center text-xs">
              <div>
                <span className="text-slate-400">龍珠進度</span>
                <p className="text-lg font-black text-orange-400">
                  {ballsCaught} / {TARGET_BALLS}
                </p>
              </div>
              <div>
                <span className="text-slate-400">剩餘時間</span>
                <p className="text-lg font-black text-amber-300">{timeLeft}s</p>
              </div>
            </div>

            <div
              onPointerMove={handlePointerMove}
              onPointerDown={handlePointerMove}
              style={{ containerType: 'size' }}
              className="relative mt-3 h-[52svh] min-h-[360px] max-h-[460px] w-full touch-none overflow-hidden rounded-xl border-2 border-amber-500/40 bg-[radial-gradient(circle_at_top,_#1e293b,_#090e17)]"
            >
              {feedback && playing && (
                <div className="pointer-events-none absolute left-1/2 top-2 z-20 -translate-x-1/2 rounded-full bg-black/70 px-3 py-0.5 text-xs font-bold text-amber-200">
                  {feedback}
                </div>
              )}

              {items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    left: `${item.x}%`,
                    transform: `translate3d(-50%, calc(${item.y}cqh - 50%), 0)`,
                  }}
                  className="pointer-events-none absolute top-0 text-2xl will-change-transform"
                >
                  {item.kind === 'ball' ? (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-yellow-300 via-orange-500 to-red-600 text-[10px] font-black text-red-950 shadow-[0_0_12px_rgba(249,115,22,0.8)]">
                      {item.stars}★
                    </div>
                  ) : item.kind === 'senzu' ? (
                    <span className="drop-shadow-[0_0_8px_rgba(74,222,128,0.8)]">🫘</span>
                  ) : (
                    <span className="drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]">💣</span>
                  )}
                </div>
              ))}

              <div
                style={{
                  transform: `translate3d(calc(${catcherX}cqw - 50%), 0, 0)`,
                }}
                className="pointer-events-none absolute bottom-4 left-0 will-change-transform"
              >
                <div className="flex h-8 w-24 items-center justify-center rounded-b-xl rounded-t-sm border-2 border-amber-300 bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 text-xs font-black text-slate-950 shadow-[0_0_15px_rgba(251,191,36,0.6)]">
                  接住龍珠
                </div>
              </div>

              {!playing && (
                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/70 p-4 text-center">
                  {failed && (
                    <p className="mb-2 text-sm font-bold text-rose-400">
                      時間到！差一點點（接到 {ballsCaught} 顆）
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={startGame}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-400 px-5 py-2.5 text-sm font-black text-slate-950 shadow-lg"
                  >
                    {failed ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    <span>{failed ? '再挑戰一次！' : '開始 20 秒接龍珠！'}</span>
                  </button>
                  <p className="mt-2 text-[11px] text-slate-300">
                    在框內左右滑動即可移動接球籃
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </motion.div>
    </div>
  )
}
