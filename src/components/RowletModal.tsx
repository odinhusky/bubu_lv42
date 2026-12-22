import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { X, Trophy, Play, RotateCcw } from 'lucide-react'
import { sound } from '../utils/sound'

interface RowletModalProps {
  highScore: number
  onUpdateHighScore: (score: number) => void
  onClose: () => void
}

type CharacterKind = 'rowlet' | 'shiny_rowlet' | 'pikachu' | 'mabosstiff' | 'potu'
type RowletMood = 'normal' | 'puffed' | 'happy' | 'dizzy' | 'bubble'

interface HoleSpawn {
  kind: CharacterKind
  mood: RowletMood
}

interface CaughtEffect {
  kind: CharacterKind
  mood: RowletMood
  delta: number
}

const GAME_SECONDS = 12
const HOLES = Array.from({ length: 9 }, (_, i) => i)
const FALLING_LEAVES = [
  { left: '8%', delay: 0, dur: 4.5, size: 16 },
  { left: '24%', delay: 1.2, dur: 5.2, size: 14 },
  { left: '42%', delay: 0.5, dur: 4.8, size: 18 },
  { left: '63%', delay: 2.1, dur: 5.5, size: 15 },
  { left: '78%', delay: 0.9, dur: 4.3, size: 16 },
  { left: '91%', delay: 1.8, dur: 5.0, size: 14 },
]

// 3D Rowlet (Normal & Shiny)
function Rowlet3D({ shiny, mood, caught }: { shiny: boolean; mood: RowletMood; caught: boolean }) {
  const bodyLight = shiny ? '#8fd3bd' : '#e6caa4'
  const bodyDark = shiny ? '#4c9680' : '#b88f5e'
  const bowtieLight = shiny ? '#3b82a6' : '#4fa36b'
  const bowtieDark = shiny ? '#1e4e68' : '#2a6b41'
  const beakFoot = shiny ? '#dc3545' : '#ea7b30'

  return (
    <motion.svg
      viewBox="0 0 140 140"
      className="h-20 w-20 drop-shadow-[0_8px_12px_rgba(0,0,0,0.85)]"
      animate={caught ? { scale: [1, 1.2, 0.9], rotate: [0, -10, 10, 0] } : { y: [0, -3, 0] }}
      transition={caught ? { duration: 0.25 } : { repeat: Infinity, duration: 0.65 }}
    >
      <defs>
        <radialGradient id={shiny ? 'rS' : 'rN'} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor={bodyLight} />
          <stop offset="75%" stopColor={bodyDark} />
          <stop offset="100%" stopColor={shiny ? '#346d5c' : '#8a653c'} />
        </radialGradient>
      </defs>
      <path d="M52 120 L44 130 M52 120 L52 132 M52 120 L60 129" stroke={beakFoot} strokeWidth="5" strokeLinecap="round" />
      <path d="M88 120 L80 129 M88 120 L88 132 M88 120 L96 130" stroke={beakFoot} strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="70" cy="74" rx="50" ry="50" fill={`url(#${shiny ? 'rS' : 'rN'})`} />
      <path d="M30 82 Q70 72 110 82 Q105 122 70 124 Q35 122 30 82 Z" fill="#f5f3ef" />
      <circle cx="53" cy="54" r="24" fill="#ffffff" />
      <circle cx="87" cy="54" r="24" fill="#ffffff" />
      {mood === 'dizzy' ? (
        <>
          <path d="M44 50 L54 58 M54 50 L44 58" stroke="#18181b" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M86 50 L96 58 M96 50 L86 58" stroke="#18181b" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : mood === 'happy' ? (
        <>
          <path d="M42 56 Q49 46 56 56" stroke="#18181b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M84 56 Q91 46 98 56" stroke="#18181b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <ellipse cx="49" cy="54" rx="6.5" ry="9" fill="#18181b" />
          <ellipse cx="91" cy="54" rx="6.5" ry="9" fill="#18181b" />
          <circle cx="47" cy="50" r="2.5" fill="#ffffff" />
          <circle cx="89" cy="50" r="2.5" fill="#ffffff" />
        </>
      )}
      <path d="M63 54 Q70 46 77 54 L70 63 Z" fill="#ffffff" stroke="#d4d4d8" strokeWidth="1" />
      <path d="M64 62 L76 62 L70 70 Z" fill={beakFoot} />
      {mood === 'bubble' && (
        <circle cx="80" cy="64" r="11" fill="#a5f3fc" fillOpacity="0.8" stroke="#ffffff" strokeWidth="1.5" />
      )}
      <path d="M70 86 Q50 75 44 88 Q52 100 70 90 Z" fill={bowtieDark} />
      <path d="M70 86 Q90 75 96 88 Q88 100 70 90 Z" fill={bowtieLight} />
    </motion.svg>
  )
}

// 3D Pikachu (-1 pt) with mocking grin when caught
function Pikachu3D({ mocking }: { mocking: boolean }) {
  return (
    <svg viewBox="0 0 140 140" className="h-20 w-20 drop-shadow-[0_8px_12px_rgba(0,0,0,0.85)]">
      <defs>
        <radialGradient id="pikaGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="65%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#ca8a04" />
        </radialGradient>
      </defs>
      {/* Ears */}
      <path d="M36 46 L20 12 L52 34 Z" fill="#facc15" stroke="#a16207" strokeWidth="2" />
      <path d="M20 12 L34 22 L28 30 Z" fill="#18181b" />
      <path d="M104 46 L120 12 L88 34 Z" fill="#facc15" stroke="#a16207" strokeWidth="2" />
      <path d="M120 12 L106 22 L112 30 Z" fill="#18181b" />
      {/* 3D Head & Body */}
      <ellipse cx="70" cy="80" rx="44" ry="44" fill="url(#pikaGrad)" />
      {/* Red Cheeks */}
      <circle cx="40" cy="82" r="9" fill="#ef4444" />
      <circle cx="100" cy="82" r="9" fill="#ef4444" />
      {/* Eyes */}
      {mocking ? (
        <>
          <path d="M44 64 L56 70 L44 74" stroke="#18181b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M96 64 L84 70 L96 74" stroke="#18181b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          {/* Mocking tongue out */}
          <path d="M62 84 Q70 98 78 84 Z" fill="#f43f5e" stroke="#18181b" strokeWidth="2" />
        </>
      ) : (
        <>
          <circle cx="52" cy="68" r="6.5" fill="#18181b" />
          <circle cx="88" cy="68" r="6.5" fill="#18181b" />
          <circle cx="50" cy="65" r="2.2" fill="#ffffff" />
          <circle cx="86" cy="65" r="2.2" fill="#ffffff" />
          <path d="M62 80 Q66 84 70 80 Q74 84 78 80" stroke="#18181b" strokeWidth="2.5" fill="none" />
        </>
      )}
      <polygon points="68,74 72,74 70,77" fill="#18181b" />
    </svg>
  )
}

// 3D Mabosstiff 獒教父 (-2 pts) with mocking toothy grin
function Mabosstiff3D({ mocking }: { mocking: boolean }) {
  return (
    <svg viewBox="0 0 140 140" className="h-20 w-20 drop-shadow-[0_8px_12px_rgba(0,0,0,0.85)]">
      <defs>
        <radialGradient id="maboGrad" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#8c7a6b" />
          <stop offset="70%" stopColor="#5c4e43" />
          <stop offset="100%" stopColor="#332b24" />
        </radialGradient>
      </defs>
      {/* Floppy Ears */}
      <ellipse cx="28" cy="66" rx="14" ry="20" fill="#4b3f36" />
      <ellipse cx="112" cy="66" rx="14" ry="20" fill="#4b3f36" />
      {/* Head */}
      <ellipse cx="70" cy="76" rx="46" ry="44" fill="url(#maboGrad)" />
      {/* Dark Charcoal Mustache Mask */}
      <path d="M26 74 Q45 58 70 72 Q95 58 114 74 L106 96 Q70 84 34 96 Z" fill="#27272a" />
      {/* Fluffy White Crest & Eyebrows */}
      <path d="M44 46 Q70 22 96 46 Q70 52 44 46 Z" fill="#e4e4e7" />
      <path d="M36 58 Q52 46 66 60" stroke="#f4f4f5" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M104 58 Q88 46 74 60" stroke="#f4f4f5" strokeWidth="8" strokeLinecap="round" fill="none" />
      {/* Eyes */}
      <circle cx="52" cy="66" r="5" fill="#18181b" />
      <circle cx="52" cy="66" r="2" fill="#facc15" />
      <circle cx="88" cy="66" r="5" fill="#18181b" />
      <circle cx="88" cy="66" r="2" fill="#facc15" />
      {/* Yellow Nose */}
      <ellipse cx="70" cy="74" rx="7" ry="4.5" fill="#eab308" />
      {/* Toothy Grin (wider & mocking when caught) */}
      <path
        d={mocking ? 'M46 86 Q70 108 94 86 Z' : 'M50 86 Q70 98 90 86 Z'}
        fill="#ffffff"
        stroke="#18181b"
        strokeWidth="2"
      />
      {mocking && <ellipse cx="70" cy="95" rx="8" ry="4" fill="#f43f5e" />}
    </svg>
  )
}

// 3D Pink Buck-tooth Bunny 波兔 (-3 pts) with mocking buck-teeth grin
function Potu3D({ mocking }: { mocking: boolean }) {
  return (
    <svg viewBox="0 0 140 140" className="h-20 w-20 drop-shadow-[0_8px_12px_rgba(0,0,0,0.85)]">
      <defs>
        <radialGradient id="potuGrad" cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#fbcfe8" />
          <stop offset="65%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#be185d" />
        </radialGradient>
      </defs>
      {/* Long Pink Rabbit Ears */}
      <ellipse cx="52" cy="28" rx="11" ry="26" fill="#f472b6" stroke="#db2777" strokeWidth="1.5" />
      <ellipse cx="52" cy="28" rx="5" ry="18" fill="#fb7185" />
      <ellipse cx="88" cy="28" rx="11" ry="26" fill="#f472b6" stroke="#db2777" strokeWidth="1.5" />
      <ellipse cx="88" cy="28" rx="5" ry="18" fill="#fb7185" />
      {/* Plump Pink Body */}
      <ellipse cx="70" cy="86" rx="44" ry="42" fill="url(#potuGrad)" />
      {/* Big Eyes */}
      {mocking ? (
        <>
          <path d="M40 70 Q48 60 56 70" stroke="#18181b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M84 70 Q92 60 100 70" stroke="#18181b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <circle cx="48" cy="68" r="9" fill="#ffffff" />
          <circle cx="48" cy="68" r="6" fill="#18181b" />
          <circle cx="92" cy="68" r="9" fill="#ffffff" />
          <circle cx="92" cy="68" r="6" fill="#18181b" />
        </>
      )}
      {/* Muzzle + Whisker Dots */}
      <ellipse cx="59" cy="84" rx="13" ry="10" fill="#fb7185" />
      <ellipse cx="81" cy="84" rx="13" ry="10" fill="#fb7185" />
      <circle cx="54" cy="83" r="2" fill="#4c0519" />
      <circle cx="62" cy="86" r="2" fill="#4c0519" />
      <circle cx="78" cy="86" r="2" fill="#4c0519" />
      <circle cx="86" cy="83" r="2" fill="#4c0519" />
      {/* Dark Nose */}
      <polygon points="62,72 78,72 70,82" fill="#3b0712" />
      {/* Iconic Two Buck Teeth */}
      <rect x="61" y="90" width="8.5" height={mocking ? 12 : 9} rx="2" fill="#ffffff" stroke="#e5e7eb" strokeWidth="1" />
      <rect x="70.5" y="90" width="8.5" height={mocking ? 12 : 9} rx="2" fill="#ffffff" stroke="#e5e7eb" strokeWidth="1" />
    </svg>
  )
}

export function RowletModal({ highScore, onUpdateHighScore, onClose }: RowletModalProps) {
  const [playing, setPlaying] = useState(false)
  const [timeLeft, setTimeLeft] = useState(GAME_SECONDS)
  const [score, setScore] = useState(0)
  const [spawns, setSpawns] = useState<Record<number, HoleSpawn>>({})
  const [caughtEffects, setCaughtEffects] = useState<Record<number, CaughtEffect>>({})
  const [finished, setFinished] = useState(false)
  const caughtRef = useRef(caughtEffects)
  caughtRef.current = caughtEffects
  const scoreRef = useRef(score)
  scoreRef.current = score

  // Pure 1-second interval that never resets when score changes
  useEffect(() => {
    if (!playing) return
    const interval = setInterval(() => {
      setTimeLeft((t) => (t <= 1 ? 0 : t - 1))
    }, 1000)
    return () => clearInterval(interval)
  }, [playing])

  // Finish game when timeLeft hits 0
  useEffect(() => {
    if (!playing || timeLeft > 0) return
    setPlaying(false)
    setSpawns({})
    setFinished(true)
    if (scoreRef.current > highScore) {
      onUpdateHighScore(scoreRef.current)
      sound.playChime()
    }
  }, [playing, timeLeft, highScore, onUpdateHighScore])

  // Spawn 2 to 6 characters simultaneously across the 9 tree holes (skip holes still showing caught effect)
  useEffect(() => {
    if (!playing) return
    const spawnBatch = () => {
      const availableHoles = HOLES.filter((h) => !caughtRef.current[h])
      const count = Math.min(availableHoles.length, 2 + Math.floor(Math.random() * 5))
      const shuffled = [...availableHoles].sort(() => Math.random() - 0.5).slice(0, count)
      const next: Record<number, HoleSpawn> = {}

      shuffled.forEach((holeIdx) => {
        const roll = Math.random()
        let kind: CharacterKind = 'rowlet'
        if (roll < 0.45) kind = 'rowlet'
        else if (roll < 0.6) kind = 'shiny_rowlet'
        else if (roll < 0.76) kind = 'pikachu'
        else if (roll < 0.89) kind = 'mabosstiff'
        else kind = 'potu'

        next[holeIdx] = { kind, mood: 'normal' }
      })
      setSpawns(next)
    }

    spawnBatch()
    const interval = setInterval(spawnBatch, 950)
    return () => clearInterval(interval)
  }, [playing])

  const startGame = () => {
    sound.unlock()
    sound.playPop()
    setScore(0)
    setTimeLeft(GAME_SECONDS)
    setFinished(false)
    setCaughtEffects({})
    setPlaying(true)
  }

  const whack = (idx: number) => {
    if (!playing) return
    const target = spawns[idx]
    if (!target) return

    let delta = 1
    if (target.kind === 'shiny_rowlet') delta = 2
    else if (target.kind === 'pikachu') delta = -1
    else if (target.kind === 'mabosstiff') delta = -2
    else if (target.kind === 'potu') delta = -3

    if (delta > 0) {
      sound.playPop()
      navigator.vibrate?.(25)
    } else {
      sound.playHitPlayer()
      navigator.vibrate?.(55)
    }

    setScore((s) => Math.max(0, s + delta))
    setSpawns((prev) => {
      const copy = { ...prev }
      delete copy[idx]
      return copy
    })

    const moods: RowletMood[] = ['puffed', 'happy', 'dizzy', 'bubble']
    const reaction = moods[Math.floor(Math.random() * moods.length)]
    setCaughtEffects((prev) => ({
      ...prev,
      [idx]: { kind: target.kind, mood: reaction, delta },
    }))

    setTimeout(() => {
      setCaughtEffects((prev) => {
        const copy = { ...prev }
        delete copy[idx]
        return copy
      })
    }, 420)
  }

  const renderCharacter = (kind: CharacterKind, mood: RowletMood, caught: boolean) => {
    if (kind === 'rowlet') return <Rowlet3D shiny={false} mood={mood} caught={caught} />
    if (kind === 'shiny_rowlet') return <Rowlet3D shiny mood={mood} caught={caught} />
    if (kind === 'pikachu') return <Pikachu3D mocking={caught} />
    if (kind === 'mabosstiff') return <Mabosstiff3D mocking={caught} />
    return <Potu3D mocking={caught} />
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
        className="no-select relative w-full max-w-md overflow-hidden rounded-2xl border-2 border-[#7c5329] bg-gradient-to-b from-[#3d2817] via-[#2b1c10] to-[#1b1109] p-5 shadow-2xl"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, transparent, transparent 14px, #120a04 15px, transparent 17px)',
          }}
        />

        {/* Continuous Falling Green Leaves Background */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          {FALLING_LEAVES.map((leaf, i) => (
            <motion.svg
              key={i}
              viewBox="0 0 24 24"
              style={{ left: leaf.left, width: leaf.size, height: leaf.size }}
              className="absolute -top-6 opacity-55"
              animate={{
                y: [0, 520],
                x: [0, i % 2 === 0 ? 18 : -18, 0],
                rotate: [0, i % 2 === 0 ? 180 : -180],
              }}
              transition={{
                repeat: Infinity,
                duration: leaf.dur,
                delay: leaf.delay,
                ease: 'linear',
              }}
            >
              <path
                d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75"
                fill="#4ade80"
                stroke="#15803d"
                strokeWidth="1.2"
              />
            </motion.svg>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 z-30 cursor-pointer rounded-full border border-amber-400/50 bg-[#1a1109]/95 p-2 text-amber-200 shadow-md hover:bg-amber-500/20 hover:text-white"
          aria-label="關閉"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative z-10 pr-8 text-center">
          <p className="text-xs font-bold tracking-widest text-emerald-300 uppercase">
            ALOLA FOREST // 樹洞大作戰
          </p>
          <h3 className="mt-1 text-xl font-black text-amber-200">偷襲木木鴞</h3>
          <p className="mt-0.5 text-[11px] text-amber-100/85">
            木木鴞 +1｜色違 +2｜皮卡丘 -1｜獒教父 -2｜波兔 -3
          </p>
        </div>

        {/* Scoreboard */}
        <div className="relative z-10 mt-3 grid grid-cols-3 gap-2 rounded-xl border border-[#8c5e34]/60 bg-[#1a1108]/85 p-2 text-center text-xs shadow-inner">
          <div>
            <span className="text-amber-200/75">目前得分</span>
            <p className="text-lg font-black text-emerald-300">{score}</p>
          </div>
          <div>
            <span className="text-amber-200/75">剩餘時間</span>
            <p className="text-lg font-black text-amber-300">{timeLeft}s</p>
          </div>
          <div>
            <span className="inline-flex items-center gap-1 text-amber-200/75">
              <Trophy className="h-3 w-3 text-amber-400" /> 最高紀錄
            </span>
            <p className="text-lg font-black text-amber-200">{Math.max(highScore, score)}</p>
          </div>
        </div>

        {/* 3x3 Rich Tree-Bark Hollows */}
        <div className="relative z-10 mt-3 grid grid-cols-3 gap-3 rounded-2xl border border-[#6e4726] bg-[#24160b]/90 p-3 shadow-inner">
          {HOLES.map((idx) => {
            const active = playing ? spawns[idx] : undefined
            const caught = caughtEffects[idx]
            return (
              <div key={idx} className="relative">
                <button
                  type="button"
                  onPointerDown={() => whack(idx)}
                  className="relative flex h-24 w-full cursor-pointer items-end justify-center overflow-hidden rounded-full border-4 border-[#5c3a1e] bg-[radial-gradient(ellipse_at_bottom,_#070402_35%,_#1e1208_100%)] pb-1 shadow-[inset_0_10px_18px_rgba(0,0,0,0.95)] active:scale-95"
                >
                  {/* Green Leaves on Tree Hole Rim */}
                  <svg viewBox="0 0 36 24" className="pointer-events-none absolute -left-2 -top-1.5 z-20 h-6 w-8">
                    <path d="M4 18 Q10 4 24 8 Q16 18 4 18 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1.5" />
                    <path d="M12 20 Q20 10 32 16 Q22 24 12 20 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1.5" />
                  </svg>
                  <svg viewBox="0 0 36 24" className="pointer-events-none absolute -right-2 -top-1 z-20 h-5 w-7 scale-x-[-1]">
                    <path d="M4 18 Q10 4 24 8 Q16 18 4 18 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1.5" />
                  </svg>

                  {active ? (
                    <motion.div
                      initial={{ y: 48 }}
                      animate={{ y: 0 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                      className="pointer-events-none relative z-10 flex h-20 w-20 items-center justify-center"
                    >
                      {renderCharacter(active.kind, active.mood, false)}
                    </motion.div>
                  ) : caught ? (
                    <div className="pointer-events-none relative z-10 flex h-20 w-20 items-center justify-center">
                      {renderCharacter(caught.kind, caught.mood, true)}
                    </div>
                  ) : null}
                </button>

                {/* Floating Score / Mocking Pop ABOVE the tree hole */}
                {caught && (
                  <motion.span
                    initial={{ opacity: 1, y: 0, scale: 0.85 }}
                    animate={{ opacity: 0, y: -22, scale: 1.25 }}
                    transition={{ duration: 0.42 }}
                    className={`pointer-events-none absolute -top-3 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-950/90 px-2 py-0.5 text-sm font-black shadow-[0_2px_8px_rgba(0,0,0,0.9)] ${
                      caught.delta > 0 ? 'text-amber-300' : 'text-rose-400'
                    }`}
                  >
                    {caught.delta === 2
                      ? '✨ 閃光 +2!'
                      : caught.delta > 0
                        ? '+1!'
                        : `哈哈 ${caught.delta}!`}
                  </motion.span>
                )}
              </div>
            )
          })}
        </div>

        {/* Controls */}
        <div className="relative z-10 mt-4 text-center">
          {!playing ? (
            <button
              type="button"
              onClick={startGame}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-sm font-black text-slate-950 shadow-lg hover:brightness-105"
            >
              {finished ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>
                {finished
                  ? `時間到！拿下 ${score} 分，再玩一次`
                  : '開始抓木木鴞！（12秒）'}
              </span>
            </button>
          ) : (
            <p className="text-xs font-medium text-emerald-300">
              🦉 閃開皮卡丘、獒教父與波兔，專心抓木木鴞！
            </p>
          )}
        </div>
      </motion.div>
    </div>
  )
}
