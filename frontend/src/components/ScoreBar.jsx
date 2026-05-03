import React, { useEffect, useRef, useState } from 'react'

export function getScoreColor(score) {
  if (score >= 75) return { bar: 'bg-green-ats', text: 'text-green-ats', glow: 'score-glow-green', border: 'border-green-ats/30' }
  if (score >= 50) return { bar: 'bg-amber-ats', text: 'text-amber-ats', glow: 'score-glow-amber', border: 'border-amber-ats/30' }
  return { bar: 'bg-red-ats', text: 'text-red-ats', glow: 'score-glow-red', border: 'border-red-ats/30' }
}

export function ScoreBar({ label, score, delay = 0 }) {
  const [width, setWidth] = useState(0)
  const colors = getScoreColor(score)

  useEffect(() => {
    const t = setTimeout(() => setWidth(score), delay + 100)
    return () => clearTimeout(t)
  }, [score, delay])

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-soft font-body">{label}</span>
        <span className={`text-xs font-mono font-semibold ${colors.text}`}>{score}</span>
      </div>
      <div className="h-1.5 bg-bg-border rounded-full overflow-hidden">
        <div
          className={`h-full ${colors.bar} rounded-full transition-all duration-700 ease-out`}
          style={{ width: `${width}%`, transitionDelay: `${delay}ms` }}
        />
      </div>
    </div>
  )
}

export function ScoreBadge({ score }) {
  const colors = getScoreColor(score)
  return (
    <div className={`w-14 h-14 rounded-xl border ${colors.border} ${colors.glow} flex flex-col items-center justify-center flex-shrink-0`}>
      <span className={`font-mono font-bold text-lg leading-none ${colors.text}`}>{score}</span>
      <span className="text-muted text-[9px] mt-0.5 font-mono">ATS</span>
    </div>
  )
}