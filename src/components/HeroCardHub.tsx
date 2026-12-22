import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Camera, RotateCcw, Download, Check } from 'lucide-react'
import { HeartContainerIcon } from './BirthdayLetterModal'
import { CuccoSvg } from './CuccoSvg'
import dragonBallImg from '../assets/dragon_ball.jpg'
import rowletThumb from '../assets/rowlet/rowlet_3.png'
import heroCrestImg from '../assets/ui/hero_crest.png'
import iconHandCream from '../assets/ui/icon_hand_cream.png'
import iconCeramide from '../assets/ui/icon_ceramide.png'
import iconBathSalt from '../assets/ui/icon_bath_salt.png'
import { compressAvatarImage } from '../utils/imageCompress'
import { sound } from '../utils/sound'

interface HeroCardHubProps {
  avatarUrl: string | null
  dragonBallRedeemed: boolean
  rowletHighScore: number
  cuccoGlideHigh: number
  cuccoSwarmWins: number
  onAvatarChange: (dataUrl: string) => void
  onOpenDragonBall: () => void
  onOpenRowlet: () => void
  onOpenCuccoGlide: () => void
  onOpenCuccoSwarm: () => void
  onOpenLetter: () => void
  onReplay: () => void
}

export function HeroCardHub({
  avatarUrl,
  dragonBallRedeemed,
  rowletHighScore,
  cuccoGlideHigh,
  cuccoSwarmWins,
  onAvatarChange,
  onOpenDragonBall,
  onOpenRowlet,
  onOpenCuccoGlide,
  onOpenCuccoSwarm,
  onOpenLetter,
  onReplay,
}: HeroCardHubProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [savingCard, setSavingCard] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)

  const handleSaveCard = async () => {
    if (!cardRef.current || savingCard) return
    setSavingCard(true)
    sound.playPop()
    try {
      const { toPng } = await import('html-to-image')
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        backgroundColor: '#0b131b',
        cacheBust: true,
      })

      const res = await fetch(dataUrl)
      const blob = await res.blob()
      const file = new File([blob], 'bubu_lv42_adventure_log.png', { type: 'image/png' })

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: '勇者 Bubu LV.42 冒險日誌',
        })
      } else {
        const link = document.createElement('a')
        link.download = 'bubu_lv42_adventure_log.png'
        link.href = dataUrl
        link.click()
      }
      setSavedNotice(true)
      setTimeout(() => setSavedNotice(false), 2200)
    } catch {
      // User cancelled share or browser blocked
    } finally {
      setSavingCard(false)
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const compressed = await compressAvatarImage(file, 400)
      onAvatarChange(compressed)
      sound.playChime()
    } catch {
      // Ignore invalid image files
    }
    e.target.value = ''
  }

  return (
    <div className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col items-center px-3 py-4">
      {/* Main Adventure Log Card */}
      <motion.div
        ref={cardRef}
        initial={{ y: 14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45 }}
        className="relative w-full rounded-xl border-2 border-[#c8a355] bg-[#122029] p-4 shadow-[0_0_40px_rgba(0,0,0,0.85)]"
      >
        {/* Inner Cyan & Gold Zonai Frame */}
        <div className="pointer-events-none absolute inset-1.5 rounded-lg border border-[#3dd6c6]/45" />
        <span className="pointer-events-none absolute left-1.5 top-1.5 h-5 w-5 border-l-2 border-t-2 border-[#f3d179]" />
        <span className="pointer-events-none absolute right-1.5 top-1.5 h-5 w-5 border-r-2 border-t-2 border-[#f3d179]" />
        <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-5 w-5 border-b-2 border-l-2 border-[#f3d179]" />
        <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-5 w-5 border-b-2 border-r-2 border-[#f3d179]" />
        <span className="pointer-events-none absolute left-1/2 top-0.5 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border border-[#3dd6c6] bg-[#122029]" />
        <span className="pointer-events-none absolute left-0.5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border border-[#3dd6c6] bg-[#122029]" />
        <span className="pointer-events-none absolute right-0.5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border border-[#3dd6c6] bg-[#122029]" />

        {/* Header */}
        <div className="relative z-10 pt-1 text-center">
          <p className="text-xs font-extrabold tracking-[0.14em] text-[#f5d061]">
            ★ ADVENTURE LOG // 冒險日誌 ★
          </p>
          <h1 className="mt-1 text-lg font-black tracking-wide text-[#f7eed7]">
            挑戰達成！➔ LV.42 勇者升級
          </h1>
          <div className="mt-2.5 inline-block rounded-full border border-[#c8a355] bg-[#13222d] px-4 py-1 text-xs font-bold text-[#f3e5be] shadow-inner">
            主要挑戰：慶祝勇者 Bubu 42 歲生日
          </div>
        </div>

        {/* Hero Profile Row (Default Image 3 Crest + Uploadable Photo) */}
        <div className="relative z-10 mt-4 flex items-center gap-3 px-1">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="group relative flex h-20 w-24 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-[#c8a355]/70 bg-[#101e27] shadow-md transition hover:border-[#3dd6c6]"
            title="點擊上傳或更換大頭貼"
          >
            <img
              src={avatarUrl || heroCrestImg}
              alt="勇者 Bubu 頭像"
              className={`h-full w-full ${avatarUrl ? 'object-cover' : 'object-contain p-0.5'}`}
            />
            <div className="absolute bottom-1 right-1 rounded-full border border-[#c8a355] bg-[#0e1b24]/90 p-1 text-[#f5d061]">
              <Camera className="h-3 w-3" />
            </div>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="min-w-0 flex-1">
            <h2 className="text-base font-black text-[#f7eed7]">勇者：Bubu (LV.42)</h2>
            <div className="mt-1 flex flex-wrap items-center gap-0.5 text-[11px] leading-none">
              {Array.from({ length: 14 }).map((_, i) => (
                <span key={i} className="text-[#ef4444]">♥</span>
              ))}
              <span className="text-[#fbbf24]">💛</span>
              <span className="ml-1 font-bold text-[#f7eed7]">x 20</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-[#f7eed7]">
              <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-[#22c55e] bg-[#22c55e]/30" />
              <span>精力：MAX</span>
            </div>
            <p className="mt-1 text-xs font-bold text-[#f3e5be]">【海拉魯肌肉守護者】</p>
          </div>
        </div>

        {/* 初始戰利品（三件套）— Using Exact Ornate Zonai Frame Assets */}
        <div className="relative z-10 mt-4 grid grid-cols-3 gap-2">
          <div className="flex flex-col items-center text-center">
            <img
              src={iconHandCream}
              alt="尿素護手霜"
              className="aspect-[180/188] w-full rounded-lg object-contain"
            />
            <p className="mt-1 text-xs font-black leading-tight text-[#f7eed7]">
              尿素護手霜
            </p>
            <p className="mt-0.5 text-[10px] leading-tight text-[#cbd5e1]">
              （重訓厚繭修護）
            </p>
          </div>

          <div className="flex flex-col items-center text-center">
            <img
              src={iconCeramide}
              alt="神經醯胺乳液"
              className="aspect-[180/188] w-full rounded-lg object-contain"
            />
            <p className="mt-1 text-xs font-black leading-tight text-[#f7eed7]">
              神經醯胺乳液
            </p>
            <p className="mt-0.5 text-[10px] leading-tight text-[#cbd5e1]">
              （皮膚屏障防禦）
            </p>
          </div>

          <div className="flex flex-col items-center text-center">
            <img
              src={iconBathSalt}
              alt="精油浴鹽"
              className="aspect-[180/188] w-full rounded-lg object-contain"
            />
            <p className="mt-1 text-xs font-black leading-tight text-[#f7eed7]">
              精油浴鹽
            </p>
            <p className="mt-0.5 text-[10px] leading-tight text-[#cbd5e1]">
              （海拉魯精力岩鹽・沐浴恢復精力、消除疲勞）
            </p>
          </div>
        </div>

        {/* 【特別報酬已解鎖】 */}
        <div className="relative z-10 mt-4 rounded-md border border-[#6e6a56] bg-[#363529]/90 px-3 py-2.5 shadow-inner">
          <p className="text-center text-xs font-black text-[#f7eed7]">
            【特別報酬已解鎖】
          </p>
          <ul className="mt-1.5 space-y-1 text-[11px] text-[#f3ead3]">
            <li>★ 專屬按摩護理：指定部位深度放鬆（冷卻時間：視老公心情）</li>
            <li>★ 台東跨年特選行程：專屬神隊友全程應援</li>
          </ul>
        </div>

        {/* Bottom Quote Box */}
        <div className="relative z-10 mt-3 rounded-md border border-[#c8a355]/70 bg-[#0b151d] p-3 text-center text-xs leading-relaxed text-[#f7eed7]">
          「42歲新篇章正式開啟！願 Bubu 在新的一年繼續熱血冒險、健康強壯。老公永遠是你的最強後援！生日快樂！」
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-xs text-[#f5d061]">
            ▼
          </span>
        </div>
      </motion.div>

      {/* Save / Share Adventure Log Card Button */}
      <button
        type="button"
        onClick={handleSaveCard}
        disabled={savingCard}
        className="mt-3.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#c8a355]/80 bg-gradient-to-r from-[#1c2e3d] to-[#13222e] py-2.5 text-sm font-black text-[#f5d061] shadow-md transition active:scale-95 hover:border-[#3dd6c6]"
      >
        {savedNotice ? (
          <>
            <Check className="h-4 w-4 text-emerald-400" />
            <span className="text-emerald-300">已產生冒險日誌圖片！</span>
          </>
        ) : (
          <>
            <Download className="h-4 w-4" />
            <span>{savingCard ? '圖片產生中...' : '儲存 / 分享冒險日誌截圖'}</span>
          </>
        )}
      </button>

      {/* Bottom 2x2 Action Menu Buttons */}
      <div className="mt-3 grid w-full grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            sound.playPop()
            onOpenDragonBall()
          }}
          className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-orange-400/50 bg-[#18212e] p-3 text-left shadow-md transition active:scale-95 hover:border-orange-300"
        >
          <img
            src={dragonBallImg}
            alt="七龍珠"
            className="h-10 w-10 shrink-0 rounded-full border border-amber-400/50 object-cover"
          />
          <div className="min-w-0">
            <p className="text-xs font-black text-amber-200">七龍珠集氣抽獎</p>
            <p className="truncate text-[10px] text-orange-300">
              {dragonBallRedeemed ? '已領取按摩券' : '點此召喚神龍！'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playPop()
            onOpenRowlet()
          }}
          className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-emerald-400/50 bg-[#142420] p-3 text-left shadow-md transition active:scale-95 hover:border-emerald-300"
        >
          <img
            src={rowletThumb}
            alt="木木鴞"
            className="h-10 w-10 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0">
            <p className="text-xs font-black text-emerald-200">偷襲木木鴞</p>
            <p className="truncate text-[10px] text-emerald-300">
              最高分：{rowletHighScore} 分
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playPop()
            onOpenCuccoGlide()
          }}
          className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-sky-400/50 bg-[#122233] p-3 text-left shadow-md transition active:scale-95 hover:border-sky-300"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-500/15">
            <CuccoSvg flapping className="h-9 w-9" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black text-sky-200">咕咕雞滑翔接寶</p>
            <p className="truncate text-[10px] text-sky-300">
              最高分：{cuccoGlideHigh} 分
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playPop()
            onOpenCuccoSwarm()
          }}
          className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-rose-400/50 bg-[#2a151d] p-3 text-left shadow-md transition active:scale-95 hover:border-rose-300"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-500/15">
            <CuccoSvg angry flapping className="h-9 w-9" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black text-rose-200">閃避暴怒雞群</p>
            <p className="truncate text-[10px] text-orange-300">
              過關：{cuccoSwarmWins} 次
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playPop()
            onOpenLetter()
          }}
          className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-rose-400/50 bg-[#231823] p-3 text-left shadow-md transition active:scale-95 hover:border-rose-300"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-500/15">
            <HeartContainerIcon className="h-8 w-8" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black text-rose-200">給勇者的生日信</p>
            <p className="truncate text-[10px] text-rose-300/90">常駐重溫祝福</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playPop()
            onReplay()
          }}
          className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-teal-400/40 bg-[#12202a] p-3 text-left shadow-md transition active:scale-95 hover:border-teal-300"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-500/20 text-teal-300">
            <RotateCcw className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black text-teal-200">重玩打怪開寶箱</p>
            <p className="truncate text-[10px] text-teal-300/90">重溫升級儀式</p>
          </div>
        </button>
      </div>
    </div>
  )
}
