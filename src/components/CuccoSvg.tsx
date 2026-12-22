import { motion } from 'framer-motion'

export function CuccoSvg({
  angry = false,
  flapping = false,
  className = 'h-12 w-12',
}: {
  angry?: boolean
  flapping?: boolean
  className?: string
}) {
  return (
    <svg viewBox="0 0 100 100" className={`${className} drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]`}>
      {/* Tail feathers */}
      <path d="M16 54 Q6 36 20 34 Q24 44 26 54 Z" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
      {/* Plump White Body */}
      <ellipse cx="50" cy="60" rx="28" ry="22" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
      {/* Flapping Wing */}
      <motion.path
        d="M36 52 Q52 44 62 60 Q48 70 36 62 Z"
        fill="#e2e8f0"
        stroke="#64748b"
        strokeWidth="1.8"
        animate={flapping ? { rotate: [-22, 16, -22] } : { rotate: 0 }}
        transition={flapping ? { repeat: Infinity, duration: 0.22 } : undefined}
        style={{ originX: '42px', originY: '54px' }}
      />
      {/* Head */}
      <circle cx="68" cy="40" r="15" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />
      {/* Red Comb */}
      <path
        d="M58 26 Q62 14 68 24 Q74 14 78 26 Q70 30 58 26 Z"
        fill="#ef4444"
        stroke="#991b1b"
        strokeWidth="1.5"
      />
      {/* Red Wattle */}
      <ellipse cx="75" cy="50" rx="4" ry="6" fill="#ef4444" />
      {/* Beak */}
      <polygon points="81,38 94,42 81,46" fill="#f59e0b" stroke="#b45309" strokeWidth="1.2" />
      {/* Eye */}
      {angry ? (
        <>
          <circle cx="72" cy="37" r="4" fill="#dc2626" />
          <path d="M65 31 L77 35" stroke="#18181b" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="72" cy="37" r="3.5" fill="#0f172a" />
          <circle cx="71" cy="35.8" r="1.2" fill="#ffffff" />
        </>
      )}
      {/* Feet */}
      <path d="M44 81 L40 91 M56 81 L54 91" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
