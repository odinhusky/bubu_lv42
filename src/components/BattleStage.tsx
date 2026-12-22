import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import shieldOnlyImg from '../assets/ui/shield_only.png'
import { sound } from '../utils/sound'

interface BattleStageProps {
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
  xPct: number
  yPct: number
}

const MAX_HP = 420 // 10 hits of -42
const MAX_HEARTS = 3

function HeartIcon({ state }: { state: 'full' | 'half' | 'empty' }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]">
      <defs>
        <clipPath id="halfHeartClip">
          <rect x="0" y="0" width="12" height="24" />
        </clipPath>
      </defs>
      {/* Empty heart base */}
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

export function BattleStage({ onVictory }: BattleStageProps) {
  const [hp, setHp] = useState(MAX_HP)
  const [hearts, setHearts] = useState(MAX_HEARTS)
  const [pos, setPos] = useState({ x: 110, y: 120 })
  const arenaRef = useRef<HTMLDivElement | null>(null)
  const [eyeState, setEyeState] = useState<'normal' | 'angry' | 'stunned'>('normal')
  const [shaking, setShaking] = useState(false)
  const [damageFlash, setDamageFlash] = useState(false)
  const [slashes, setSlashes] = useState<SlashEffect[]>([])
  const [bossAttacks, setBossAttacks] = useState<BossAttackVfx[]>([])
  const [defeated, setDefeated] = useState(false)
  const [playerDown, setPlayerDown] = useState(false)
  const [isHiding, setIsHiding] = useState(false)
  const [shielding, setShielding] = useState(false)
  const [blockNotice, setBlockNotice] = useState(false)
  const [reviving, setReviving] = useState(false)

  // Floating Master Sword tracker
  const [swordPos, setSwordPos] = useState<{ x: number; y: number; visible: boolean }>({
    x: 160,
    y: 160,
    visible: false,
  })
  const [swinging, setSwinging] = useState(false)

  const posRef = useRef(pos)
  posRef.current = pos
  const eyeStateRef = useRef(eyeState)
  eyeStateRef.current = eyeState
  const defeatedRef = useRef(defeated)
  defeatedRef.current = defeated
  const playerDownRef = useRef(playerDown)
  playerDownRef.current = playerDown
  const isHidingRef = useRef(isHiding)
  isHidingRef.current = isHiding
  const shieldingRef = useRef(shielding)
  shieldingRef.current = shielding

  const getRandomArenaPos = () => {
    const w = arenaRef.current?.clientWidth || 340
    const h = arenaRef.current?.clientHeight || 380
    return {
      x: 56 + Math.random() * Math.max(80, w - 180),
      y: 56 + Math.random() * Math.max(80, h - 180),
    }
  }

  // Move Queen Gohma around the arena using GPU transform (occasionally hides outside frame!)
  useEffect(() => {
    if (defeated || playerDown) return
    const speed = hp < MAX_HP * 0.4 ? 520 : 720
    const mover = setInterval(() => {
      const w = arenaRef.current?.clientWidth || 340
      const h = arenaRef.current?.clientHeight || 380
      // 24% chance to retreat outside the frame (player can't hit her, she can't attack)
      if (Math.random() < 0.24) {
        setIsHiding(true)
        isHidingRef.current = true
        setEyeState('normal')
        eyeStateRef.current = 'normal'
        const side = Math.random()
        if (side < 0.34) setPos({ x: -190, y: h * 0.35 })
        else if (side < 0.67) setPos({ x: w + 30, y: h * 0.35 })
        else setPos({ x: w * 0.35, y: -170 })
      } else {
        setIsHiding(false)
        isHidingRef.current = false
        setPos(getRandomArenaPos())
      }
    }, speed)
    return () => clearInterval(mover)
  }, [defeated, playerDown, hp])

  // Queen Gohma periodic attack: skips if hiding; blocked if player is holding Shield!
  useEffect(() => {
    if (defeated || playerDown) return
    const attackTimer = setInterval(() => {
      if (defeatedRef.current || playerDownRef.current || isHidingRef.current) return
      setEyeState('angry')
      eyeStateRef.current = 'angry'

      setTimeout(() => {
        if (defeatedRef.current || playerDownRef.current || isHidingRef.current) return
        if (eyeStateRef.current !== 'angry') return

        // Check if player is guarding with Hylian Shield!
        if (shieldingRef.current) {
          sound.playShieldBlock()
          navigator.vibrate?.(35)
          setBlockNotice(true)
          setTimeout(() => setBlockNotice(false), 750)
          setEyeState('normal')
          eyeStateRef.current = 'normal'
          return
        }

        sound.playHitPlayer()
        navigator.vibrate?.(55)
        const vfxId = Date.now() + Math.random()
        setBossAttacks((prev) => [
          ...prev.slice(-3),
          { id: vfxId, xPct: posRef.current.x, yPct: posRef.current.y },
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
        setEyeState('normal')
        eyeStateRef.current = 'normal'
      }, 700)
    }, 2600)
    return () => clearInterval(attackTimer)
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

  const handleHitBoss = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    if (defeated || playerDown) return
    sound.unlock()
    sound.playSlash()
    navigator.vibrate?.(30)

    const parentRect = e.currentTarget.parentElement?.getBoundingClientRect()
    if (parentRect) {
      triggerSwordSwing(e.clientX - parentRect.left, e.clientY - parentRect.top)
    }

    setEyeState('stunned')
    eyeStateRef.current = 'stunned'
    setTimeout(() => {
      if (eyeStateRef.current === 'stunned') {
        setEyeState('normal')
        eyeStateRef.current = 'normal'
      }
    }, 300)

    setShaking(true)
    setTimeout(() => setShaking(false), 180)

    setPos(getRandomArenaPos())

    const nextHp = Math.max(0, hp - 42)
    setHp(nextHp)

    if (nextHp === 0) {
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
      setHearts(MAX_HEARTS)
      setPlayerDown(false)
      setEyeState('normal')
      eyeStateRef.current = 'normal'
    }, 900)
  }

  const hpPercent = Math.round((hp / MAX_HP) * 100)
  const eyeColor =
    eyeState === 'angry'
      ? '#dc2626'
      : eyeState === 'stunned'
        ? '#4ade80'
        : '#f59e0b'

  return (
    <div
      className={`no-select relative flex min-h-[100svh] flex-col justify-between px-4 py-5 transition-colors ${
        shaking ? 'animate-shake' : ''
      } ${damageFlash ? 'bg-rose-950/45' : ''}`}
    >
      {/* Top HUD: 3 Hearts on Left + Boss HP */}
      <div className="mx-auto w-full max-w-md space-y-2.5 pr-10">
        <div className="flex items-center gap-1.5">
          {Array.from({ length: MAX_HEARTS }).map((_, idx) => {
            const diff = hearts - idx
            const state = diff >= 1 ? 'full' : diff >= 0.5 ? 'half' : 'empty'
            return <HeartIcon key={idx} state={state} />
          })}
          <span className="ml-1.5 text-xs font-bold text-amber-200">
            勇者 Bubu ({hearts} / {MAX_HEARTS})
          </span>
        </div>

        <div className="rounded-xl border border-amber-500/40 bg-[#131d19]/90 p-2.5 shadow-lg">
          <div className="mb-1 flex items-center justify-between text-xs font-bold">
            <span className="text-amber-200">大德庫樹 Boss：寄生甲蟲女王・戈瑪</span>
            <span className="text-rose-300">
              {hp} / {MAX_HP}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full border border-amber-400/40 bg-slate-950 p-0.5">
            <motion.div
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-rose-600 via-orange-500 to-amber-400"
              animate={{ scaleX: hpPercent / 100 }}
              transition={{ duration: 0.15 }}
            />
          </div>
        </div>
      </div>

      {/* Arena Wrapper (allows Shield button to straddle bottom border!) */}
      <div className="relative mx-auto my-3 mb-7 w-full max-w-md">
      {/* Interactive Battle Arena (Large Master Sword Cursor) */}
      <div
        ref={arenaRef}
        onPointerMove={handleArenaPointerMove}
        onPointerLeave={() => setSwordPos((s) => ({ ...s, visible: false }))}
        onPointerDown={handleArenaTap}
        className="relative h-[56svh] w-full cursor-none overflow-hidden rounded-2xl border-2 border-emerald-800/60 bg-[radial-gradient(circle_at_center,_#18291d_0%,_#09110c_88%)] shadow-inner"
      >
        {/* Deku Tree Interior Cavern Background (Bark Walls, Roots, Vines, Webs, Light Shaft) */}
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
          {/* Sunlit Shaft from top of Deku Tree */}
          <polygon points="145,0 255,0 320,480 80,480" fill="url(#sunShaft)" />
          {/* Curved Organic Tree Bark Walls (Left & Right) */}
          <path d="M0 0 Q55 120 22 240 Q48 360 0 480 L0 0 Z" fill="#27180c" opacity="0.85" />
          <path d="M400 0 Q345 120 378 240 Q352 360 400 480 L400 0 Z" fill="#27180c" opacity="0.85" />
          {/* Arching Roots Overhead */}
          <path d="M0 36 Q120 85 200 18 Q280 85 400 36 L400 0 L0 0 Z" fill="#1e1309" opacity="0.9" />
          <path d="M18 0 Q60 110 15 260" stroke="#3b2513" strokeWidth="10" fill="none" opacity="0.6" />
          <path d="M382 0 Q340 110 385 260" stroke="#3b2513" strokeWidth="10" fill="none" opacity="0.6" />
          {/* Hanging Moss Vines */}
          <path d="M68 18 Q74 68 64 115" stroke="#4d7c0f" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
          <path d="M124 26 Q118 65 128 96" stroke="#65a30d" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.65" />
          <path d="M326 22 Q334 74 320 124" stroke="#4d7c0f" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
          {/* Corner Spiderwebs */}
          <g stroke="#cbd5e1" strokeWidth="1" opacity="0.22" fill="none">
            <path d="M0 80 L70 0 M0 55 L45 0 M18 18 Q40 28 45 0 M30 35 Q60 45 70 0" />
            <path d="M400 80 L330 0 M400 55 L355 0 M382 18 Q360 28 355 0 M370 35 Q340 45 330 0" />
          </g>
          {/* Wooden Arena Floor Ring */}
          <ellipse cx="200" cy="400" rx="150" ry="42" fill="#1a2414" stroke="#3f6212" strokeWidth="2" opacity="0.5" />
          {/* Floating Deku Spores */}
          <circle cx="110" cy="140" r="3" fill="#d9f99d" opacity="0.55" />
          <circle cx="285" cy="190" r="2.5" fill="#bef264" opacity="0.5" />
          <circle cx="165" cy="295" r="3" fill="#a3e635" opacity="0.45" />
          <circle cx="245" cy="115" r="2" fill="#ecfccb" opacity="0.6" />
        </svg>

        {/* Queen Gohma Red-Eye Charge Telegraph Ring (pure x/y Framer Motion) */}
        {eyeState === 'angry' && !defeated && !playerDown && (
          <motion.div
            initial={{ x: pos.x, y: pos.y, scale: 0.7, opacity: 0.9 }}
            animate={{ x: pos.x, y: pos.y, scale: 1.5, opacity: 0 }}
            transition={{ repeat: Infinity, duration: 0.45 }}
            className="pointer-events-none absolute left-0 top-0 h-36 w-36 rounded-full border-4 border-rose-500/80 shadow-[0_0_24px_rgba(239,68,68,0.8)]"
          />
        )}

        {/* Queen Gohma Attack Shockwave & Claw Slash VFX (fixed at Boss position!) */}
        <AnimatePresence>
          {bossAttacks.map((atk) => (
            <motion.div
              key={atk.id}
              initial={{ x: atk.xPct, y: atk.yPct, opacity: 0.95, scale: 0.4 }}
              animate={{ x: atk.xPct, y: atk.yPct, opacity: 0, scale: 2.1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="pointer-events-none absolute left-0 top-0 z-20"
            >
              <svg viewBox="0 0 120 120" className="h-36 w-36">
                <circle cx="60" cy="60" r="50" fill="none" stroke="#ef4444" strokeWidth="5" />
                <path d="M22 32 L98 88 M35 20 L105 70 M15 48 L85 100" stroke="#fca5a5" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Shield Barrier Overlay when Guarding */}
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

        {/* Faithful Ocarina of Time Queen Gohma (GPU x/y transform = 0 CLS!) */}
        <motion.button
          type="button"
          onPointerDown={handleHitBoss}
          disabled={isHiding}
          animate={
            defeated
              ? { x: pos.x, y: pos.y, scale: [1, 1.3, 0], opacity: 0, rotate: 360 }
              : {
                  x: pos.x,
                  y: pos.y,
                  scale: eyeState === 'angry' ? 1.14 : 1,
                }
          }
          transition={
            defeated
              ? { duration: 0.65 }
              : { type: 'spring', stiffness: 360, damping: 20 }
          }
          className="absolute left-0 top-0 cursor-none p-1 focus:outline-none"
        >
          <svg
            viewBox="0 0 240 200"
            className="h-36 w-44 drop-shadow-[0_14px_18px_rgba(0,0,0,0.85)]"
          >
            {/* 8 Segmented Armored Arachnid Legs (4 Left, 4 Right) */}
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
            {/* Inner leg highlights */}
            <g stroke="#5c402c" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d="M72 78 L36 42 L16 66" />
              <path d="M66 92 L24 76 L10 106" />
              <path d="M68 108 L26 118 L16 148" />
              <path d="M76 122 L46 148 L43 175" />
              <path d="M168 78 L204 42 L224 66" />
              <path d="M174 92 L216 76 L230 106" />
              <path d="M172 108 L214 118 L224 148" />
              <path d="M164 122 L194 148 L197 175" />
            </g>

            {/* Bulbous Rear Abdomen */}
            <ellipse cx="120" cy="70" rx="46" ry="34" fill="#323b26" stroke="#181c12" strokeWidth="4" />
            <path d="M90 50 L102 32 L114 48 L126 30 L138 48 L150 36 L154 58" fill="#4b5336" stroke="#181c12" strokeWidth="3" />

            {/* Heavy Armored Cephalothorax */}
            <path
              d="M64 96 C64 62, 176 62, 176 96 C176 132, 148 144, 120 144 C92 144, 64 132, 64 96 Z"
              fill="#4a3525"
              stroke="#1c130c"
              strokeWidth="4"
            />
            {/* Jagged Brow Armor Plates */}
            <path d="M70 84 L96 64 L120 74 L144 64 L170 84 L152 94 L120 84 L88 94 Z" fill="#634832" stroke="#1c130c" strokeWidth="3" />

            {/* Sharp Venomous Mandibles / Pincers */}
            <path d="M84 132 Q72 158 98 164 Q90 148 96 136 Z" fill="#785a42" stroke="#1c130c" strokeWidth="3" />
            <path d="M156 132 Q168 158 142 164 Q150 148 144 136 Z" fill="#785a42" stroke="#1c130c" strokeWidth="3" />

            {/* Giant Menacing Central Eye */}
            <circle cx="120" cy="108" r="26" fill="#18181b" stroke="#9ca3af" strokeWidth="3" />
            <circle cx="120" cy="108" r="20" fill={eyeColor} />
            {/* Eye Veins */}
            <path d="M103 102 L111 106 M137 102 L129 106 M106 118 L113 114 M134 118 L127 114" stroke="#7f1d1d" strokeWidth="1.5" opacity="0.55" />
            <ellipse cx="120" cy="108" rx="5.5" ry="15" fill="#09090b" />
            <circle cx="112" cy="99" r="4" fill="#ffffff" opacity="0.8" />
          </svg>
        </motion.button>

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

        {/* Master Sword positioned directly at tap/pointer without sliding from top-left */}
        {swordPos.visible && !playerDown && (
          <div
            style={{ transform: `translate3d(${swordPos.x - 10}px, ${swordPos.y - 10}px, 0)` }}
            className="pointer-events-none absolute left-0 top-0 z-30"
          >
            <motion.div
              animate={{
                rotate: swinging ? -60 : -12,
                scale: swinging ? 1.18 : 1,
              }}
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

        {/* Player Down / Navi Fairy Revive Overlay */}
        {playerDown && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/80 p-5 text-center backdrop-blur-xs cursor-auto">
            <p className="text-lg font-black text-rose-400">勇者體力歸零！</p>
            <p className="mt-1 text-xs text-sky-200">
              呼喚妖精「娜維 (Navi)」為勇者恢復生命！
            </p>

            {/* Flying Navi Fairy Effect on Click */}
            <div className="relative mt-5 flex items-center justify-center">
              {reviving && (
                <motion.div
                  initial={{ y: 0, x: 0, scale: 0.7, opacity: 1 }}
                  animate={{ y: -130, x: [0, 28, -24, 16], scale: 1.35, opacity: 0 }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                  className="pointer-events-none absolute z-50"
                >
                  {/* Ocarina of Time Navi Fairy SVG */}
                  <svg viewBox="0 0 80 70" className="h-16 w-16 drop-shadow-[0_0_16px_rgba(56,189,248,0.95)]">
                    {/* 4 Translucent Fairy Wings */}
                    <path d="M34 32 Q10 10 12 30 Q18 38 34 35 Z" fill="#e0f2fe" opacity="0.85" stroke="#7dd3fc" strokeWidth="1.2" />
                    <path d="M46 32 Q70 10 68 30 Q62 38 46 35 Z" fill="#e0f2fe" opacity="0.85" stroke="#7dd3fc" strokeWidth="1.2" />
                    <path d="M35 38 Q18 44 22 56 Q32 54 36 41 Z" fill="#bae6fd" opacity="0.75" />
                    <path d="M45 38 Q62 44 58 56 Q48 54 44 41 Z" fill="#bae6fd" opacity="0.75" />
                    {/* Glowing Cyan Core */}
                    <circle cx="40" cy="36" r="11" fill="#38bdf8" />
                    <circle cx="40" cy="36" r="7" fill="#e0f2fe" />
                    <circle cx="37" cy="33" r="2.5" fill="#ffffff" />
                  </svg>
                </motion.div>
              )}

              <button
                type="button"
                onClick={handleRevive}
                className="relative flex cursor-pointer items-center gap-2 rounded-full border-2 border-sky-300 bg-gradient-to-r from-sky-400 via-cyan-300 to-sky-400 px-6 py-3 text-sm font-black text-slate-950 shadow-[0_0_30px_rgba(56,189,248,0.75)] transition active:scale-95"
              >
                {/* Left & Right Button Fairy Wings */}
                <svg viewBox="0 0 28 24" className="h-6 w-6 -ml-1">
                  <path d="M24 14 Q4 2 4 14 Q8 20 24 16 Z" fill="#ffffff" opacity="0.9" />
                </svg>
                <span>✨ 娜維妖精復活！</span>
                <svg viewBox="0 0 28 24" className="h-6 w-6 -mr-1 scale-x-[-1]">
                  <path d="M24 14 Q4 2 4 14 Q8 20 24 16 Z" fill="#ffffff" opacity="0.9" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Circular Hylian Shield Button Straddling the Bottom Border (Half Outside!) */}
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

      {/* Bottom Status Hint (fixed height prevents layout shift) */}
      <div className="mx-auto flex h-11 w-full max-w-md items-center justify-center rounded-xl border border-amber-400/30 bg-[#121e2b]/90 px-4 text-center text-xs font-semibold text-amber-200">
        {defeated ? (
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 animate-spin text-amber-300" />
            <span>擊敗戈瑪女王！準備升級 LV.42...</span>
          </span>
        ) : shielding ? (
          <span className="text-sky-300">🛡️ 海利亞之盾展開中！（可抵擋紅眼攻擊）</span>
        ) : isHiding ? (
          <span className="text-teal-300">🕷️ 戈瑪女王躲到框外陰影了！</span>
        ) : (
          <span>⚔️ 按住下方盾牌防禦攻擊，或揮劍打斷紅眼蓄力！</span>
        )}
      </div>
    </div>
  )
}
