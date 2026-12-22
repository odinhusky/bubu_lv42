import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { X, FastForward } from 'lucide-react'

interface BirthdayLetterModalProps {
  onClose: () => void
}

const LETTER_TEXT = `親愛的 Bubu：

42 歲生日快樂！

這一年我們一起走過很多日常與訓練的日子，看著你每天認真重訓、自律又溫柔地照顧身邊的人，其實我一直都很佩服你。

你平常很少主動開口要什麼禮物，所以這次聽你許願想要「神經醯胺乳液」的時候，我就決定要親自幫你調配一套專屬於你的《海拉魯肌肉守護者》補給裝備——不管是保護雙手硬繭的護手霜、修復肌膚的乳液，還是幫你消除疲勞的精油浴鹽，都是為了讓你在新的一歲繼續強壯又放鬆。

謝謝你一直是我的神隊友，新的一年，我也會繼續在台東、在健身房、在每一個日常裡陪著你。

LV.42 冒險正式開啟，老公永遠是你最強的後援！`

// Zelda Crystal Heart Container SVG (matching reference screenshot)
export function HeartContainerIcon({ className = 'h-11 w-11 shrink-0' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 76" className={`${className} drop-shadow-[0_0_10px_rgba(244,63,94,0.65)]`}>
      <defs>
        <linearGradient id="hcRim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#a7f3d0" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id="hcRuby" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fda4af" />
          <stop offset="45%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#be123c" />
        </linearGradient>
      </defs>
      {/* Ornate Beveled Outer Frame */}
      <path
        d="M40 70 C40 70 6 48 6 24 C6 11 16 4 27 4 C33 4 38 8 40 13 C42 8 47 4 53 4 C64 4 74 11 74 24 C74 48 40 70 40 70 Z"
        fill="url(#hcRim)"
        stroke="#fef08a"
        strokeWidth="2"
      />
      {/* Faceted Crystal Ruby Heart */}
      <path
        d="M40 62 C40 62 13 43 13 24 C13 15 20 10 27 10 C33 10 38 14 40 19 C42 14 47 10 53 10 C60 10 67 15 67 24 C67 43 40 62 40 62 Z"
        fill="url(#hcRuby)"
        stroke="#fecdd3"
        strokeWidth="1.2"
      />
      {/* Crystal Facets & Sparkles */}
      <polygon points="40,19 26,28 40,46 54,28" fill="#ffffff" opacity="0.22" />
      <polygon points="27,10 18,22 26,28 40,19" fill="#ffffff" opacity="0.32" />
      <circle cx="21" cy="18" r="2.2" fill="#ffffff" opacity="0.9" />
      <circle cx="60" cy="20" r="1.5" fill="#ffffff" opacity="0.75" />
    </svg>
  )
}

export function BirthdayLetterModal({ onClose }: BirthdayLetterModalProps) {
  const [displayedCount, setDisplayedCount] = useState(0)
  const isDone = displayedCount >= LETTER_TEXT.length

  useEffect(() => {
    if (isDone) return
    const timer = setTimeout(() => {
      setDisplayedCount((c) => c + 2)
    }, 30)
    return () => clearTimeout(timer)
  }, [displayedCount, isDone])

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[85svh] w-full max-w-md flex-col rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-[#1a2634] to-[#0f1722] p-5 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 z-20 cursor-pointer rounded-full border border-slate-600/60 bg-slate-800/80 p-1.5 text-slate-300 hover:text-white"
          aria-label="關閉"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-3 flex items-center gap-2.5 border-b border-amber-400/30 pb-3 pr-8">
          <HeartContainerIcon />
          <div>
            <p className="text-[11px] font-bold tracking-widest text-teal-300 uppercase">
              HERO&apos;S LETTER
            </p>
            <h3 className="text-base font-black text-amber-200">
              💌 給勇者 Bubu 的生日信
            </h3>
          </div>
        </div>

        <div className="overflow-y-auto pr-1 text-sm leading-relaxed text-[#f3ead3] whitespace-pre-line">
          {LETTER_TEXT.slice(0, displayedCount)}
          {!isDone && <span className="inline-block animate-pulse text-amber-300">▌</span>}
          {isDone && (
            <motion.p
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="mt-4 text-right text-xl font-black tracking-widest text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]"
            >
              我愛你 ❤️
            </motion.p>
          )}
        </div>

        {!isDone && (
          <button
            type="button"
            onClick={() => setDisplayedCount(LETTER_TEXT.length)}
            className="mt-3 inline-flex cursor-pointer items-center justify-center gap-1.5 self-end rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-400/20"
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>顯示全文</span>
          </button>
        )}
      </motion.div>
    </div>
  )
}
