import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import zonaiChestBase from '../assets/ui/zonai_chest_base.png'
import zonaiChestLid from '../assets/ui/zonai_chest_lid.png'
import { sound } from '../utils/sound'

interface ChestStageProps {
  onOpened: () => void
}

const HOLD_DURATION_MS = 2000

const LIGHT_MOTES = [
  { x: -45, delay: 0 },
  { x: -20, delay: 0.12 },
  { x: 0, delay: 0.05 },
  { x: 22, delay: 0.18 },
  { x: 48, delay: 0.08 },
]

export function ChestStage({ onOpened }: ChestStageProps) {
  const [holding, setHolding] = useState(false)
  const [progress, setProgress] = useState(0)
  const [opened, setOpened] = useState(false)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef<number>(0)
  const lastSoundStepRef = useRef<number>(0)

  useEffect(() => {
    if (!holding || opened) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (!opened) {
        setProgress(0)
        lastSoundStepRef.current = 0
      }
      return
    }

    startRef.current = performance.now()
    const tick = (now: number) => {
      const elapsed = now - startRef.current
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS)
      setProgress(pct)

      if (now - lastSoundStepRef.current > 115) {
        lastSoundStepRef.current = now
        sound.playChestSuspenseStep(pct)
      }

      if (pct >= 1) {
        setOpened(true)
        setHolding(false)
        sound.playChestOpen()
        navigator.vibrate?.([40, 40, 100])
        confetti({
          particleCount: 130,
          spread: 95,
          origin: { y: 0.55 },
          colors: ['#2dd4bf', '#fbbf24', '#fef08a', '#ffffff'],
        })
        setTimeout(() => {
          onOpened()
        }, 1850)
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [holding, opened, onOpened])

  const radius = 56
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - progress)

  return (
    <div
      className="no-select flex min-h-[100svh] flex-col items-center justify-between px-5 py-10 text-center"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="w-full max-w-md rounded-xl border border-[#3dd6c6]/50 bg-[#101e27]/90 px-4 py-3 shadow-lg">
        <p className="text-xs font-semibold tracking-widest text-[#3dd6c6] uppercase">
          ★ ZONAI TREASURE // 佐納烏古代寶箱 ★
        </p>
        <h2 className="mt-1 text-lg font-bold text-amber-100">
          {opened ? '登登登登——！！獲得生日大禮！' : '長按左納烏寶箱開啟'}
        </h2>
      </div>

      {/* Zonai Treasure Chest + Dramatic Open Animation */}
      <div className="relative my-6 flex flex-col items-center justify-center">
        <motion.div
          onPointerDown={() => {
            if (!opened) {
              sound.unlock()
              setHolding(true)
            }
          }}
          onPointerUp={() => setHolding(false)}
          onPointerLeave={() => setHolding(false)}
          onPointerCancel={() => setHolding(false)}
          animate={
            opened
              ? { y: [0, -18, 0], scale: [1, 1.12, 1.04] }
              : holding
                ? { x: [-3, 3, -3, 3, 0], scale: 0.97 }
                : { y: [0, -5, 0] }
          }
          transition={
            opened
              ? { duration: 0.55, ease: 'easeOut' }
              : holding
                ? { repeat: Infinity, duration: 0.14 }
                : { repeat: Infinity, duration: 2.5, ease: 'easeInOut' }
          }
          className="relative cursor-pointer select-none"
        >
          {/* Charging / Opened Cyan-Gold Aura */}
          <div
            className="pointer-events-none absolute -inset-4 rounded-full blur-2xl transition-opacity duration-300"
            style={{
              background:
                'radial-gradient(circle, rgba(61,214,198,0.45), rgba(251,191,36,0.35), transparent)',
              opacity: opened ? 1 : holding ? 0.5 + progress * 0.5 : 0.35,
            }}
          />

          {/* Dramatic Opening Light Pillar, Shockwave Rings & Rising Motes */}
          {opened && (
            <>
              <motion.div
                initial={{ opacity: 0, scaleY: 0.1, scaleX: 0.4 }}
                animate={{ opacity: [0, 1, 0.85], scaleY: 1.1, scaleX: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="pointer-events-none absolute -top-36 left-1/2 z-20 h-64 w-64 -translate-x-1/2 bg-gradient-to-t from-amber-300/90 via-teal-200/50 to-transparent blur-md"
                style={{ clipPath: 'polygon(28% 100%, 72% 100%, 100% 0%, 0% 0%)' }}
              />
              <motion.div
                initial={{ scale: 0.5, opacity: 0.9 }}
                animate={{ scale: 2.1, opacity: 0 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                className="pointer-events-none absolute inset-0 z-20 rounded-full border-4 border-amber-300"
              />
              <motion.div
                initial={{ scale: 0.5, opacity: 0.9 }}
                animate={{ scale: 1.75, opacity: 0 }}
                transition={{ duration: 0.7, delay: 0.1, ease: 'easeOut' }}
                className="pointer-events-none absolute inset-0 z-20 rounded-full border-4 border-[#3dd6c6]"
              />
              {LIGHT_MOTES.map((m, idx) => (
                <motion.span
                  key={idx}
                  initial={{ x: m.x, y: 10, opacity: 1, scale: 0.8 }}
                  animate={{ x: m.x * 1.4, y: -150, opacity: 0, scale: 1.4 }}
                  transition={{ duration: 1.1, delay: m.delay, ease: 'easeOut' }}
                  className="pointer-events-none absolute left-1/2 top-1/3 z-30 h-3 w-3 -translate-x-1/2 rounded-full bg-amber-200 shadow-[0_0_12px_#fde047]"
                />
              ))}
            </>
          )}

          {/* Zonai Chest Split Base + Opening Lid Layers */}
          <div
            className={`relative z-10 h-60 w-72 overflow-visible rounded-2xl border-2 transition-all duration-300 ${
              opened
                ? 'border-amber-300 shadow-[0_0_50px_rgba(251,191,36,0.7)]'
                : holding
                  ? 'border-[#3dd6c6] shadow-[0_0_35px_rgba(61,214,198,0.5)]'
                  : 'border-[#c8a355]/60 shadow-[0_18px_30px_rgba(0,0,0,0.85)]'
            }`}
          >
            {/* Dark interior glow visible as lid lifts */}
            {opened && (
              <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                className="pointer-events-none absolute left-1/2 top-[44%] z-10 h-14 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-200/90 blur-md"
              />
            )}

            {/* Chest Base Layer */}
            <img
              src={zonaiChestBase}
              alt="佐納烏古代寶箱底座"
              draggable={false}
              className="pointer-events-none absolute inset-0 z-10 h-full w-full rounded-2xl object-cover"
            />

            {/* Chest Lid Layer (Physically Hinges Open Upward!) */}
            <motion.img
              src={zonaiChestLid}
              alt="佐納烏古代寶箱蓋子"
              draggable={false}
              animate={
                opened
                  ? { y: -58, x: -10, rotate: -18, scale: 0.96 }
                  : { y: 0, x: 0, rotate: 0, scale: 1 }
              }
              transition={{ type: 'spring', stiffness: 150, damping: 14 }}
              style={{ originX: '25%', originY: '48%' }}
              className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-2xl object-cover"
            />
          </div>

          {/* Zelda Stamina Wheel Overlay */}
          {!opened && (
            <div className="pointer-events-none relative z-20 mx-auto -mt-6 w-fit rounded-full border border-emerald-400/50 bg-[#0b131b]/95 p-1.5 shadow-xl">
              <svg className="h-16 w-16 -rotate-90" viewBox="0 0 128 128">
                <circle cx="64" cy="64" r={radius} stroke="#1e293b" strokeWidth="12" fill="none" />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  stroke="#10b981"
                  strokeWidth="12"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-xs font-extrabold text-emerald-300">
                {Math.round(progress * 100)}%
              </span>
            </div>
          )}
        </motion.div>
      </div>

      <p className="rounded-full border border-[#3dd6c6]/40 bg-[#101e27]/90 px-5 py-2.5 text-sm font-medium text-amber-200">
        {opened
          ? '✨ 正在展開冒險日誌...'
          : holding
            ? '🎵 懸疑集氣中...繼續按住！'
            : '👆 長按寶箱 2 秒開啟'}
      </p>
    </div>
  )
}
