import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, Check, X } from 'lucide-react'
import { sound } from '../utils/sound'

interface QuestIntroStageProps {
  onAccept: () => void
}

const MAX_LAYER = 999

export function QuestIntroStage({ onAccept }: QuestIntroStageProps) {
  const [started, setStarted] = useState(false)
  const [showTriforce, setShowTriforce] = useState(true)
  const [layer, setLayer] = useState(1)

  const isFinalLayer = layer >= MAX_LAYER

  useEffect(() => {
    if (!started) return
    const timer = setTimeout(() => {
      setShowTriforce(false)
      sound.playSystemPopup()
    }, 5000)
    return () => clearTimeout(timer)
  }, [started])

  const handleStart = () => {
    sound.unlock()
    sound.playChime()
    setStarted(true)
  }

  const handleDecline = () => {
    sound.unlock()
    if (layer >= MAX_LAYER) return
    const nextLayer = layer + 1
    setLayer(nextLayer)
    sound.playSystemAlert(nextLayer)
    navigator.vibrate?.(30)
  }

  const handleAccept = () => {
    sound.unlock()
    sound.playChime()
    navigator.vibrate?.([30, 30])
    onAccept()
  }

  const visualStackCount = Math.min(layer - 1, 12)

  if (!started) {
    return (
      <div className="no-select relative flex min-h-[100svh] flex-col items-center justify-center px-5 text-center">
        <motion.button
          type="button"
          onClick={handleStart}
          whileTap={{ scale: 0.95 }}
          animate={{ scale: [1, 1.04, 1] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
          className="flex cursor-pointer flex-col items-center rounded-2xl border border-slate-300/40 bg-[#0d1924]/90 px-8 py-7 shadow-[0_0_40px_rgba(226,232,240,0.2)] backdrop-blur-md"
        >
          <svg viewBox="0 0 120 105" className="h-20 w-20 drop-shadow-[0_0_18px_rgba(255,255,255,0.7)]">
            <polygon points="60,6 32,54 88,54" fill="#e2e8f0" stroke="#ffffff" strokeWidth="2" />
            <polygon points="32,54 4,102 60,102" fill="#e2e8f0" stroke="#ffffff" strokeWidth="2" />
            <polygon points="88,54 60,102 116,102" fill="#e2e8f0" stroke="#ffffff" strokeWidth="2" />
          </svg>
          <p className="mt-4 text-base font-black tracking-[0.2em] text-slate-100 uppercase">
            點擊開啟勇者試煉
          </p>
          <p className="mt-1 text-xs text-sky-200/80">
            （建議開啟聲音以獲得最佳體驗）
          </p>
        </motion.button>
      </div>
    )
  }

  return (
    <div className="no-select relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5">
      <AnimatePresence mode="wait">
        {/* Phase 1: Radiant Silver-White Triforce Awakening Intro */}
        {showTriforce ? (
          <motion.div
            key="triforce-intro"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.15 }}
            transition={{ duration: 0.45 }}
            className="relative flex flex-col items-center text-center"
          >
            {/* Luminous Silver-Ice Aura Halo */}
            <motion.div
              animate={{ scale: [0.92, 1.14, 0.92], opacity: [0.45, 0.85, 0.45] }}
              transition={{ repeat: Infinity, duration: 2.0, ease: 'easeInOut' }}
              className="pointer-events-none absolute -top-6 h-48 w-48 rounded-full bg-[radial-gradient(circle,_rgba(255,255,255,0.45)_0%,_rgba(186,230,253,0.2)_45%,_transparent_72%)] blur-xl"
            />

            <motion.svg
              viewBox="0 0 120 105"
              className="relative z-10 h-36 w-36 drop-shadow-[0_0_26px_rgba(255,255,255,0.9)]"
              initial={{ scale: 0.65, rotate: -180 }}
              animate={{ scale: [0.65, 1.06, 1], rotate: 0 }}
              transition={{ duration: 1.6, ease: 'easeOut' }}
            >
              <defs>
                <linearGradient id="silverTriforce" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="50%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </linearGradient>
              </defs>
              <polygon points="60,6 32,54 88,54" fill="url(#silverTriforce)" stroke="#ffffff" strokeWidth="2" />
              <polygon points="32,54 4,102 60,102" fill="url(#silverTriforce)" stroke="#ffffff" strokeWidth="2" />
              <polygon points="88,54 60,102 116,102" fill="url(#silverTriforce)" stroke="#ffffff" strokeWidth="2" />
            </motion.svg>

            <motion.p
              initial={{ opacity: 0.6, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
              className="relative z-10 mt-6 text-sm font-black tracking-[0.28em] text-slate-100 uppercase drop-shadow-[0_0_12px_rgba(255,255,255,0.65)]"
            >
              THE LEGEND OF BUBU
            </motion.p>
            <p className="relative z-10 mt-1.5 text-xs tracking-widest text-sky-200/90">
              大德庫樹的試煉即將甦醒...
            </p>
          </motion.div>
        ) : (
          /* Phase 2: Solo Leveling Stacking Blue System Windows (+1 each decline) */
          <motion.div
            key="quest-window-container"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="relative flex w-full max-w-sm items-center justify-center"
          >
            {/* Stacked Background Windows */}
            {Array.from({ length: visualStackCount }).map((_, idx) => {
              const offset = (visualStackCount - idx) * 5
              return (
                <div
                  key={idx}
                  style={{
                    transform: `translate(${offset}px, ${-offset}px)`,
                  }}
                  className="pointer-events-none absolute inset-0 rounded-sm border border-cyan-400/45 bg-[#051529]/75 shadow-[0_0_16px_rgba(34,211,238,0.2)]"
                />
              )
            })}

            {/* Active Front System Window */}
            <motion.div
              key={layer}
              initial={{ scale: 0.94, opacity: 0.85, y: -4 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 450, damping: 26 }}
              className={`relative z-10 w-full border-2 bg-[#041224]/95 p-5 backdrop-blur-md ${
                isFinalLayer
                  ? 'border-cyan-300 shadow-[0_0_45px_rgba(34,211,238,0.65)]'
                  : 'border-cyan-400/85 shadow-[0_0_32px_rgba(6,182,212,0.45)]'
              }`}
            >
              {/* Corner HUD Brackets */}
              <span className="pointer-events-none absolute -left-1 -top-1 h-3 w-3 border-l-2 border-t-2 border-cyan-200" />
              <span className="pointer-events-none absolute -right-1 -top-1 h-3 w-3 border-r-2 border-t-2 border-cyan-200" />
              <span className="pointer-events-none absolute -bottom-1 -left-1 h-3 w-3 border-b-2 border-l-2 border-cyan-200" />
              <span className="pointer-events-none absolute -bottom-1 -right-1 h-3 w-3 border-b-2 border-r-2 border-cyan-200" />

              {/* Header */}
              <div className="flex items-center justify-between gap-1.5 border-b border-cyan-400/40 pb-2.5">
                <div className="flex min-w-0 items-center gap-1.5 text-cyan-300">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 animate-pulse text-cyan-300" />
                  <span className="truncate text-[10px] font-black tracking-wider uppercase">
                    SYSTEM // QUEST
                  </span>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-bold text-cyan-200">
                  LAYER {layer}/{MAX_LAYER}
                </span>
              </div>

              {/* Body */}
              <div className="my-5 text-center">
                <p className="text-xs font-bold tracking-widest text-cyan-400 uppercase">
                  [ SPECIAL QUEST ]
                </p>
                <h1 className="mt-2 text-lg font-black tracking-wide text-white drop-shadow-[0_0_10px_rgba(34,211,238,0.6)]">
                  勇者 Bubu 的<br />42 歲覺醒試煉
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-cyan-100/90">
                  {isFinalLayer ? (
                    <>
                      <span className="font-bold text-rose-400">
                        【系統最終強制指令】
                      </span>
                      <br />
                      已疊加至第 999 層視窗，無法再拒絕。
                      <br />
                      是否立即承接 <span className="font-bold text-amber-300">Special Quest</span>？
                    </>
                  ) : layer === 1 ? (
                    <>
                      偵測到「42 歲生日跨年時刻」
                      <br />
                      即將到來！
                      <br />
                      是否承接 <span className="font-bold text-amber-300">Special Quest</span>？
                    </>
                  ) : (
                    <>
                      <span className="font-bold text-cyan-300">
                        [警告 #{layer}] 拒絕任務將觸發系統重複彈窗！
                      </span>
                      <br />
                      是否承接 <span className="font-bold text-amber-300">Special Quest</span>？
                    </>
                  )}
                </p>
              </div>

              {/* Action Buttons */}
              <div className={`grid gap-2.5 ${isFinalLayer ? 'grid-cols-1' : 'grid-cols-2'}`}>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={handleAccept}
                  className="flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap border border-cyan-300 bg-cyan-500/25 px-2 py-3 text-xs font-black tracking-wide text-cyan-100 shadow-[0_0_15px_rgba(34,211,238,0.35)] transition hover:bg-cyan-400/35"
                >
                  <Check className="h-4 w-4 shrink-0 text-cyan-200" />
                  <span>是（接受任務）</span>
                </motion.button>

                {!isFinalLayer && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={handleDecline}
                    className="flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap border border-rose-400/60 bg-rose-500/15 px-2 py-3 text-xs font-bold tracking-wide text-rose-200 transition hover:bg-rose-500/25"
                  >
                    <X className="h-4 w-4 shrink-0 text-rose-300" />
                    <span>否（拒絕）</span>
                  </motion.button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
