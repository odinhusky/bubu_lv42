import { useEffect } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ChevronRight } from 'lucide-react'
import levelUpBanner from '../assets/ui/level_up_banner.jpg'
import { sound } from '../utils/sound'

interface LevelUpStageProps {
  onNext: () => void
}

export function LevelUpStage({ onNext }: LevelUpStageProps) {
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

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            sound.playPop()
            onNext()
          }}
          className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-6 py-3.5 text-base font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105"
        >
          <span>前往開啟寶箱</span>
          <ChevronRight className="h-5 w-5" />
        </motion.button>
      </motion.div>
    </div>
  )
}
