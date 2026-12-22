import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import shieldOnlyImg from '../assets/ui/shield_only.png'
import { sound } from '../utils/sound'

interface BattleStageProps {
  replayCount?: number
  onVictory: () => void
}

interface SlashEffect {
  id: number
  x: number
  y: number
  angle: number
}

interface BossAttackVfx {
  id: number
  x: number
  y: number
}

interface QueenEntity {
  id: number
  hp: number
  x: number
  y: number
  eyeState: 'normal' | 'angry' | 'stunned'
  isHiding: boolean
  charging: boolean
  nextAttackAt: number
}

const QUEEN_MAX_HP = 420 // 10 hits of -42 per queen

function HeartIcon({
  state,
  compact,
}: {
  state: 'full' | 'half' | 'empty'
  compact: boolean
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${compact ? 'h-4 w-4' : 'h-6 w-6'} drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]`}
    >
      <defs>
        <clipPath id="halfHeartClip">
          <rect x="0" y="0" width="12" height="24" />
        </clipPath>
      </defs>
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill="#1e293b"
        stroke="#475569"
        strokeWidth="1.5"
      />
      {state === 'full' && (
        <path
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          fill="#ef4444"
          stroke="#fca5a5"
          strokeWidth="1"
        />
      )}
      {state === 'half' && (
        <path
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          fill="#ef4444"
          clipPath="url(#halfHeartClip)"
        />
      )}
    </svg>
  )
}

function createInitialQueens(count: number): QueenEntity[] {
  const now = Date.now()
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    hp: QUEEN_MAX_HP,
    x: 40 + ((i * 55) % 180),
    y: 50 + ((i * 45) % 180),
    eyeState: 'normal',
    isHiding: false,
    charging: false,
    // Stagger each queen's initial attack window so they attack independently!
    nextAttackAt: now + 1400 + i * 650 + Math.random() * 400,
  }))
}

export function BattleStage({ replayCount = 0, onVictory }: BattleStageProps) {
  const clampedReplay = Math.min(17, Math.max(0, replayCount))
  const maxHearts = Math.min(20, 3 + clampedReplay)
  const totalQueens = clampedReplay === 0 ? 1 : maxHearts

  const [queens, setQueens] = useState<QueenEntity[]>(() => createInitialQueens(totalQueens))
  const [hearts, setHearts] = useState(maxHearts)
  const [shaking, setShaking] = useState(false)
  const [damageFlash, setDamageFlash] = useState(false)
  const [slashes, setSlashes] = useState<SlashEffect[]>([])
  const [bossAttacks, setBossAttacks] = useState<BossAttackVfx[]>([])
  const [defeated, setDefeated] = useState(false)
  const [playerDown, setPlayerDown] = useState(false)
  const [shielding, setShielding] = useState(false)
  const [blockNotice, setBlockNotice] = useState(false)
  const [reviving, setReviving] = useState(false)

  const arenaRef = useRef<HTMLDivElement | null>(null)
  const [swordPos, setSwordPos] = useState<{ x: number; y: number; visible: boolean }>({
    x: 160,
    y: 160,
    visible: false,
  })
  const [swinging, setSwinging] = useState(false)

  const queensRef = useRef(queens)
  queensRef.current = queens
  const defeatedRef = useRef(defeated)
  defeatedRef.current = defeated
  const playerDownRef = useRef(playerDown)
  playerDownRef.current = playerDown
  const shieldingRef = useRef(shielding)
  shieldingRef.current = shielding

  const getRandomArenaPos = () => {
    const w = arenaRef.current?.clientWidth || 340
    const h = arenaRef.current?.clientHeight || 380
    return {
      x: 20 + Math.random() * Math.max(80, w - 160),
      y: 24 + Math.random() * Math.max(80, h - 180),
    }
  }

  // Move all living queens independently
  useEffect(() => {
    if (defeated || playerDown) return
    const mover = setInterval(() => {
      const w = arenaRef.current?.clientWidth || 340
      const h = arenaRef.current?.clientHeight || 380
      setQueens((prev) =>
        prev.map((q) => {
          if (q.hp <= 0) return q
          if (Math.random() < 0.22) {
            const side = Math.random()
            const hidePos =
              side < 0.34
                ? { x: -190, y: h * 0.35 }
                : side < 0.67
                  ? { x: w + 30, y: h * 0.35 }
                  : { x: w * 0.35, y: -170 }
            return { ...q, ...hidePos, isHiding: true, eyeState: 'normal' }
          }
          const nextPos = getRandomArenaPos()
          return { ...q, ...nextPos, isHiding: false }
        })
      )
    }, 680)
    return () => clearInterval(mover)
  }, [defeated, playerDown])

  // Independent staggered attack scheduler for EVERY living queen!
  useEffect(() => {
    if (defeated || playerDown) return
    const scheduler = setInterval(() => {
      if (defeatedRef.current || playerDownRef.current) return
      const now = Date.now()
      const readyQueens = queensRef.current.filter(
        (q) => q.hp > 0 && !q.isHiding && !q.charging && now >= q.nextAttackAt
      )
      if (readyQueens.length === 0) return

      const readyIds = new Set(readyQueens.map((q) => q.id))
      setQueens((prev) =>
        prev.map((q) =>
          readyIds.has(q.id)
            ? {
                ...q,
                charging: true,
                eyeState: 'angry',
                nextAttackAt: now + 2600 + Math.random() * 1400,
              }
            : q
        )
      )

      readyQueens.forEach((attacker) => {
        setTimeout(() => {
          if (defeatedRef.current || playerDownRef.current) return
          const current = queensRef.current.find((q) => q.id === attacker.id)
          if (!current || current.hp <= 0 || current.isHiding) {
            setQueens((prev) =>
              prev.map((q) =>
                q.id === attacker.id ? { ...q, charging: false, eyeState: 'normal' } : q
              )
            )
            return
          }

          if (shieldingRef.current) {
            sound.playShieldBlock()
            navigator.vibrate?.(35)
            setBlockNotice(true)
            setTimeout(() => setBlockNotice(false), 750)
            setQueens((prev) =>
              prev.map((q) =>
                q.id === attacker.id ? { ...q, charging: false, eyeState: 'normal' } : q
              )
            )
            return
          }

          sound.playHitPlayer()
          navigator.vibrate?.(55)
          const vfxId = Date.now() + Math.random()
          setBossAttacks((prev) => [
            ...prev.slice(-5),
            { id: vfxId, x: current.x, y: current.y },
          ])
          setDamageFlash(true)
          setShaking(true)
          setTimeout(() => {
            setDamageFlash(false)
            setShaking(false)
          }, 240)

          setHearts((prev) => {
            const next = Math.max(0, prev - 0.5)
            if (next <= 0) setPlayerDown(true)
            return next
          })
          setQueens((prev) =>
            prev.map((q) =>
              q.id === attacker.id ? { ...q, charging: false, eyeState: 'normal' } : q
            )
          )
        }, 700)
      })
    }, 200)
    return () => clearInterval(scheduler)
  }, [defeated, playerDown])

  const triggerSwordSwing = (x: number, y: number) => {
    setSwordPos({ x, y, visible: true })
    setSwinging(true)
    setTimeout(() => setSwinging(false), 140)
    const id = Date.now() + Math.random()
    const angle = Math.random() * 70 - 35
    setSlashes((prev) => [...prev.slice(-5), { id, x, y, angle }])
  }

  const handleArenaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      const rect = e.currentTarget.getBoundingClientRect()
      setSwordPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        visible: true,
      })
    }
  }

  const handleArenaTap = (e: React.PointerEvent<HTMLDivElement>) => {
    if (defeated || playerDown) return
    sound.unlock()
    sound.playSlash()
    const rect = e.currentTarget.getBoundingClientRect()
    triggerSwordSwing(e.clientX - rect.left, e.clientY - rect.top)
  }

  const handleHitQueen = (queenId: number, e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    if (defeated || playerDown) return
    sound.unlock()
    sound.playSlash()
    navigator.vibrate?.(30)

    const parentRect = e.currentTarget.parentElement?.getBoundingClientRect()
    if (parentRect) {
      triggerSwordSwing(e.clientX - parentRect.left, e.clientY - parentRect.top)
    }

    setShaking(true)
    setTimeout(() => setShaking(false), 160)

    const nextPos = getRandomArenaPos()
    const nextQueens = queensRef.current.map((q) => {
      if (q.id !== queenId) return q
      const nextHp = Math.max(0, q.hp - 42)
      return {
        ...q,
        hp: nextHp,
        eyeState: 'stunned' as const,
        x: nextPos.x,
        y: nextPos.y,
      }
    })

    setQueens(nextQueens)

    setTimeout(() => {
      setQueens((prev) =>
        prev.map((q) =>
          q.id === queenId && q.eyeState === 'stunned' ? { ...q, eyeState: 'normal' } : q
        )
      )
    }, 280)

    if (nextQueens.every((q) => q.hp <= 0)) {
      setDefeated(true)
      setTimeout(() => {
        onVictory()
      }, 750)
    }
  }

  const handleRevive = () => {
    if (reviving) return
    sound.playChime()
    setReviving(true)
    setTimeout(() => {
      setReviving(false)
      setHearts(maxHearts)
      setPlayerDown(false)
      setQueens((prev) => prev.map((q) => ({ ...q, eyeState: 'normal' })))
    }, 900)
  }

  const totalHpRemaining = queens.reduce((acc, q) => acc + q.hp, 0)
  const totalMaxHp = totalQueens * QUEEN_MAX_HP
  const totalHpPercent = Math.round((totalHpRemaining / totalMaxHp) * 100)
  const aliveCount = queens.filter((q) => q.hp > 0).length
  const compactHearts = maxHearts > 6

  return (
    <div
      className={`no-select relative flex min-h-[100svh] flex-col justify-between px-4 py-4 transition-colors ${
        shaking ? 'animate-shake' : ''
      } ${damageFlash ? 'bg-rose-950/45' : ''}`}
    >
      {/* Top HUD: Adaptive Hearts (supports up to 23!) + Consolidated Boss Bar */}
      <div className="mx-auto w-full max-w-md space-y-2 pr-10">
        <div className="flex flex-wrap items-center gap-1">
          {Array.from({ length: maxHearts }).map((_, idx) => {
            const diff = hearts - idx
            const state = diff >= 1 ? 'full' : diff >= 0.5 ? 'half' : 'empty'
            return <HeartIcon key={idx} state={state} compact={compactHearts} />
          })}
          <span className="ml-1 text-xs font-bold text-amber-200">
            ({hearts}/{maxHearts})
          </span>
        </div>

        <div className="rounded-xl border border-amber-500/40 bg-[#131d19]/90 p-2.5 shadow-lg">
          <div className="mb-1 flex items-center justify-between text-xs font-bold">
            <span className="truncate text-amber-200">
              {totalQueens > 1
                ? `寄生女王群（剩 ${aliveCount}/${totalQueens} 隻）`
                : '大德庫樹 Boss：寄生甲蟲女王・戈瑪'}
            </span>
            <span className="shrink-0 text-rose-300">
              {totalHpRemaining} / {totalMaxHp}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full border border-amber-400/40 bg-slate-950 p-0.5">
            <motion.div
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-rose-600 via-orange-500 to-amber-400"
              animate={{ scaleX: totalHpPercent / 100 }}
              transition={{ duration: 0.15 }}
            />
          </div>
        </div>
      </div>

      {/* Arena Wrapper (allows Shield button to straddle bottom border!) */}
      <div className="relative mx-auto my-3 mb-7 w-full max-w-md">
        <div
          ref={arenaRef}
          onPointerMove={handleArenaPointerMove}
          onPointerLeave={() => setSwordPos((s) => ({ ...s, visible: false }))}
          onPointerDown={handleArenaTap}
          className="relative h-[54svh] w-full cursor-none overflow-hidden rounded-2xl border-2 border-emerald-800/60 bg-[radial-gradient(circle_at_center,_#18291d_0%,_#09110c_88%)] shadow-inner"
        >
          {/* Deku Tree Interior Cavern Background */}
          <svg
            viewBox="0 0 400 480"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <radialGradient id="dekuLight" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#3f6212" stopOpacity="0.45" />
                <stop offset="55%" stopColor="#1c2a17" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#090e09" stopOpacity="0.98" />
              </radialGradient>
              <linearGradient id="sunShaft" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#bef264" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#bef264" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect width="400" height="480" fill="url(#dekuLight)" />
            <polygon points="145,0 255,0 320,480 80,480" fill="url(#sunShaft)" />
            <path d="M0 0 Q55 120 22 240 Q48 360 0 480 L0 0 Z" fill="#27180c" opacity="0.85" />
            <path d="M400 0 Q345 120 378 240 Q352 360 400 480 L400 0 Z" fill="#27180c" opacity="0.85" />
            <path d="M0 36 Q120 85 200 18 Q280 85 400 36 L400 0 L0 0 Z" fill="#1e1309" opacity="0.9" />
            <path d="M68 18 Q74 68 64 115" stroke="#4d7c0f" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
            <path d="M326 22 Q334 74 320 124" stroke="#4d7c0f" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
            <ellipse cx="200" cy="400" rx="150" ry="42" fill="#1a2414" stroke="#3f6212" strokeWidth="2" opacity="0.5" />
          </svg>

          {/* Shield Barrier Overlay */}
          {shielding && (
            <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center rounded-2xl border-4 border-sky-400/80 bg-sky-500/15 shadow-[inset_0_0_40px_rgba(56,189,248,0.4)]">
              <div className="rounded-full border border-sky-300/70 bg-slate-950/75 px-4 py-1.5 text-xs font-black text-sky-200">
                🛡️ 海利亞之盾防禦中！
              </div>
            </div>
          )}

          {/* Perfect Block Notice */}
          <AnimatePresence>
            {blockNotice && (
              <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1.1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-40 -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 border-sky-300 bg-sky-950/90 px-4 py-2 text-base font-black text-sky-200 shadow-2xl"
              >
                🛡️ 完美防禦！無傷擋下
              </motion.div>
            )}
          </AnimatePresence>

          {/* Boss Attack Shockwave VFX */}
          <AnimatePresence>
            {bossAttacks.map((atk) => (
              <motion.div
                key={atk.id}
                initial={{ x: atk.x, y: atk.y, opacity: 0.95, scale: 0.4 }}
                animate={{ x: atk.x, y: atk.y, opacity: 0, scale: 2.1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="pointer-events-none absolute left-0 top-0 z-20"
              >
                <svg viewBox="0 0 120 120" className="h-32 w-32">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#ef4444" strokeWidth="5" />
                  <path d="M22 32 L98 88 M35 20 L105 70 M15 48 L85 100" stroke="#fca5a5" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Render All Living Queen Gohmas */}
          {queens.map((q) => {
            if (q.hp <= 0) return null
            const eyeColor =
              q.eyeState === 'angry'
                ? '#dc2626'
                : q.eyeState === 'stunned'
                  ? '#4ade80'
                  : '#f59e0b'

            return (
              <motion.button
                key={q.id}
                type="button"
                disabled={q.isHiding}
                onPointerDown={(e) => handleHitQueen(q.id, e)}
                animate={{
                  x: q.x,
                  y: q.y,
                  scale: q.eyeState === 'angry' ? 1.14 : 1,
                }}
                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                className="absolute left-0 top-0 cursor-none p-1 focus:outline-none"
              >
                {/* Red-Eye Telegraph Ring */}
                {q.eyeState === 'angry' && !q.isHiding && (
                  <span className="pointer-events-none absolute inset-0 animate-ping rounded-full border-2 border-rose-500/80" />
                )}

                {/* Individual Mini HP Bar (super helpful when multiple queens!) */}
                {totalQueens > 1 && (
                  <div className="mx-auto mb-1 h-1.5 w-20 overflow-hidden rounded-full bg-slate-950/90 border border-amber-400/50">
                    <div
                      className="h-full bg-rose-500 transition-all duration-150"
                      style={{ width: `${Math.round((q.hp / QUEEN_MAX_HP) * 100)}%` }}
                    />
                  </div>
                )}

                <svg
                  viewBox="0 0 240 200"
                  className={`${totalQueens > 4 ? 'h-24 w-28' : 'h-32 w-36'} drop-shadow-[0_12px_16px_rgba(0,0,0,0.85)]`}
                >
                  <g stroke="#291d14" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none">
                    <path d="M72 78 L36 42 L14 68" />
                    <path d="M66 92 L24 76 L8 108" />
                    <path d="M68 108 L26 118 L14 150" />
                    <path d="M76 122 L46 148 L42 178" />
                    <path d="M168 78 L204 42 L226 68" />
                    <path d="M174 92 L216 76 L232 108" />
                    <path d="M172 108 L214 118 L226 150" />
                    <path d="M164 122 L194 148 L198 178" />
                  </g>
                  <ellipse cx="120" cy="70" rx="46" ry="34" fill="#323b26" stroke="#181c12" strokeWidth="4" />
                  <path d="M90 50 L102 32 L114 48 L126 30 L138 48 L150 36 L154 58" fill="#4b5336" stroke="#181c12" strokeWidth="3" />
                  <path d="M64 96 C64 62, 176 62, 176 96 C176 132, 148 144, 120 144 C92 144, 64 132, 64 96 Z" fill="#4a3525" stroke="#1c130c" strokeWidth="4" />
                  <path d="M84 132 Q72 158 98 164 Q90 148 96 136 Z" fill="#785a42" stroke="#1c130c" strokeWidth="3" />
                  <path d="M156 132 Q168 158 142 164 Q150 148 144 136 Z" fill="#785a42" stroke="#1c130c" strokeWidth="3" />
                  <circle cx="120" cy="108" r="26" fill="#18181b" stroke="#9ca3af" strokeWidth="3" />
                  <circle cx="120" cy="108" r="20" fill={eyeColor} />
                  <ellipse cx="120" cy="108" rx="5.5" ry="15" fill="#09090b" />
                  <circle cx="112" cy="99" r="4" fill="#ffffff" opacity="0.8" />
                </svg>
              </motion.button>
            )
          })}

          {/* Sword Slash Arc Effects */}
          <AnimatePresence>
            {slashes.map((s) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 1, scale: 0.55 }}
                animate={{ opacity: 0, scale: 1.45 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.26 }}
                style={{ left: s.x, top: s.y, transform: `translate(-50%, -50%) rotate(${s.angle}deg)` }}
                className="pointer-events-none absolute"
              >
                <svg viewBox="0 0 100 100" className="h-28 w-28">
                  <path d="M10 74 Q50 10 90 26" stroke="#38bdf8" strokeWidth="8" strokeLinecap="round" fill="none" />
                  <path d="M16 70 Q50 16 86 28" stroke="#fef08a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                </svg>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Master Sword */}
          {swordPos.visible && !playerDown && (
            <div
              style={{ transform: `translate3d(${swordPos.x - 10}px, ${swordPos.y - 10}px, 0)` }}
              className="pointer-events-none absolute left-0 top-0 z-30"
            >
              <motion.div
                animate={{ rotate: swinging ? -60 : -12, scale: swinging ? 1.18 : 1 }}
                transition={{ duration: 0.06 }}
                className="origin-bottom-right"
              >
                <svg viewBox="0 0 72 72" className="h-16 w-16 drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]">
                  <polygon points="8,8 20,10 46,36 36,46 10,20" fill="#e2e8f0" stroke="#334155" strokeWidth="1.5" />
                  <line x1="11" y1="11" x2="41" y2="41" stroke="#94a3b8" strokeWidth="1.5" />
                  <polygon points="31,31 35,31 33,35" fill="#fbbf24" />
                  <path d="M29 49 L49 29 L53 33 L46 42 L52 46 L46 52 L42 46 L33 53 Z" fill="#2563eb" stroke="#93c5fd" strokeWidth="1.2" />
                  <circle cx="43" cy="43" r="3" fill="#fbbf24" />
                  <line x1="45" y1="45" x2="58" y2="58" stroke="#15803d" strokeWidth="5.5" strokeLinecap="round" />
                  <circle cx="60" cy="60" r="3.5" fill="#fbbf24" stroke="#92400e" strokeWidth="1" />
                </svg>
              </motion.div>
            </div>
          )}

          {/* Navi Fairy Revive Overlay */}
          {playerDown && (
            <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/80 p-5 text-center backdrop-blur-xs cursor-auto">
              <p className="text-lg font-black text-rose-400">勇者體力歸零！</p>
              <p className="mt-1 text-xs text-sky-200">呼喚妖精「娜維 (Navi)」為勇者恢復生命！</p>
              <div className="relative mt-5 flex items-center justify-center">
                {reviving && (
                  <motion.div
                    initial={{ y: 0, x: 0, scale: 0.7, opacity: 1 }}
                    animate={{ y: -130, x: [0, 28, -24, 16], scale: 1.35, opacity: 0 }}
                    transition={{ duration: 0.85, ease: 'easeOut' }}
                    className="pointer-events-none absolute z-50"
                  >
                    <svg viewBox="0 0 80 70" className="h-16 w-16 drop-shadow-[0_0_16px_rgba(56,189,248,0.95)]">
                      <path d="M34 32 Q10 10 12 30 Q18 38 34 35 Z" fill="#e0f2fe" opacity="0.85" stroke="#7dd3fc" strokeWidth="1.2" />
                      <path d="M46 32 Q70 10 68 30 Q62 38 46 35 Z" fill="#e0f2fe" opacity="0.85" stroke="#7dd3fc" strokeWidth="1.2" />
                      <circle cx="40" cy="36" r="11" fill="#38bdf8" />
                      <circle cx="40" cy="36" r="7" fill="#e0f2fe" />
                    </svg>
                  </motion.div>
                )}
                <button
                  type="button"
                  onClick={handleRevive}
                  className="relative flex cursor-pointer items-center gap-2 rounded-full border-2 border-sky-300 bg-gradient-to-r from-sky-400 via-cyan-300 to-sky-400 px-6 py-3 text-sm font-black text-slate-950 shadow-[0_0_30px_rgba(56,189,248,0.75)] transition active:scale-95"
                >
                  <span>✨ 娜維妖精復活！</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Circular Hylian Shield Button Straddling Bottom Border */}
        {!playerDown && !defeated && (
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation()
              sound.unlock()
              setShielding(true)
            }}
            onPointerUp={(e) => {
              e.stopPropagation()
              setShielding(false)
            }}
            onPointerLeave={() => setShielding(false)}
            onPointerCancel={() => setShielding(false)}
            onContextMenu={(e) => e.preventDefault()}
            className={`absolute -bottom-9 left-1/2 z-40 flex h-18 w-18 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full border-2 p-2 shadow-2xl transition active:scale-95 ${
              shielding
                ? 'border-sky-300 bg-sky-500/85 shadow-[0_0_28px_rgba(56,189,248,0.95)] ring-4 ring-sky-400/40'
                : 'border-[#c8a355] bg-[#0e1f2b] hover:border-[#3dd6c6]'
            }`}
            aria-label="舉起海利亞之盾防禦"
          >
            <img
              src={shieldOnlyImg}
              alt="海利亞之盾"
              draggable={false}
              className="pointer-events-none h-full w-full object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]"
            />
          </button>
        )}
      </div>

      {/* Bottom Status Hint */}
      <div className="mx-auto flex h-11 w-full max-w-md items-center justify-center rounded-xl border border-amber-400/30 bg-[#121e2b]/90 px-4 text-center text-xs font-semibold text-amber-200">
        {defeated ? (
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 animate-spin text-amber-300" />
            <span>擊敗全部戈瑪女王！準備升級 LV.42...</span>
          </span>
        ) : shielding ? (
          <span className="text-sky-300">🛡️ 海利亞之盾展開中！（可擋下所有女王攻擊）</span>
        ) : (
          <span>⚔️ 點擊女王攻擊！紅眼蓄力時快按住盾牌防禦！</span>
        )}
      </div>
    </div>
  )
}
