import { useEffect } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ChevronRight } from 'lucide-react'
import levelUpBanner from '../assets/ui/level_up_banner.jpg'
import { sound } from '../utils/sound'

interface LevelUpStageProps {
  alreadyOpened?: boolean
  onNext: () => void
}

export function LevelUpStage({ alreadyOpened = false, onNext }: LevelUpStageProps) {
  useEffect(() => {
    sound.playLevelUp()
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.55 },
      colors: ['#fbbf24', '#2dd4bf', '#fde68a', '#ffffff'],
    })
  }, [])

  return (
    <div className="no-select flex min-h-[100svh] flex-col items-center justify-center px-5 text-center">
      <motion.div
        initial={{ scale: 0.78, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', bounce: 0.4, duration: 0.65 }}
        className="w-full max-w-md rounded-2xl border-2 border-[#c8a355] bg-[#142029] p-5 shadow-[0_0_60px_rgba(251,191,36,0.22)]"
      >
        {alreadyOpened ? (
          <>
            <div className="mx-auto rounded-xl border-2 border-[#c8a355]/80 bg-gradient-to-b from-[#172a36] to-[#0f1c24] px-4 py-4 shadow-inner">
              <p className="text-xs font-black tracking-[0.2em] text-[#3dd6c6] uppercase">
                ★ VICTORY // 討伐達成 ★
              </p>
              <h2 className="mt-1.5 text-2xl font-black tracking-wide text-amber-300 drop-shadow-[0_2px_8px_rgba(251,191,36,0.4)]">
                恭喜擊敗 Boss！
              </h2>
              <p className="mt-1 text-xs font-bold text-slate-200">
                寄生甲蟲女王群已被完全擊退！
              </p>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-200">
              勇者 <span className="font-bold text-amber-300">Bubu</span> 展現了壓倒性的實力！
              <br />
              （古代寶箱已開啟過，可直接檢視冒險日誌）
            </p>
          </>
        ) : (
          <>
            {/* Exact Level Up Banner Image from User Asset */}
            <img
              src={levelUpBanner}
              alt="LEVEL UP! LV.41 -> LV.42 恭喜勇者成功晉級！"
              className="mx-auto w-full rounded-xl object-contain shadow-lg"
            />

            <p className="mt-4 text-sm leading-relaxed text-slate-200">
              勇者 <span className="font-bold text-amber-300">Bubu</span> 正式完成升級試煉！
              <br />
              前方出現了一個散發光芒的古代寶箱...
            </p>
          </>
        )}

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            sound.playPop()
            onNext()
          }}
          className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-6 py-3.5 text-base font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105"
        >
          <span>{alreadyOpened ? '查看升級明細' : '前往開啟寶箱'}</span>
          <ChevronRight className="h-5 w-5" />
        </motion.button>
      </motion.div>
    </div>
  )
}
