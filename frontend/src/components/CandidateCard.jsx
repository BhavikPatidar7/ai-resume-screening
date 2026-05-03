import React, { useState } from 'react'
import { ChevronDown, ChevronUp, User, Mail, Phone, Briefcase, Check, X, Tag } from 'lucide-react'
import { ScoreBar, ScoreBadge, getScoreColor } from './ScoreBar'

const BREAKDOWN_LABELS = {
  keyword_match: 'Keyword Match',
  skills_match: 'Skills Match',
  experience_match: 'Experience Match',
  education_match: 'Education Match',
  format_score: 'Resume Format',
}

const REC_STYLES = {
  Shortlist: 'bg-green-glow border-green-ats/30 text-green-ats',
  Maybe: 'bg-amber-ats/10 border-amber-ats/30 text-amber-ats',
  Reject: 'bg-red-ats/10 border-red-ats/30 text-red-ats',
}

export default function CandidateCard({ candidate, rank, total, animDelay = 0 }) {
  const [open, setOpen] = useState(false)
  const colors = getScoreColor(candidate.ats_score)
  const breakdown = candidate.score_breakdown || {}

  return (
    <div
      className="bg-bg-card border border-bg-border rounded-2xl overflow-hidden animate-slide-up"
      style={{ animationDelay: `${animDelay}ms` }}
    >
      {/* Rank stripe */}
      <div className={`h-0.5 w-full ${colors.bar}`} style={{ opacity: 0.6 }} />

      {/* Main Row */}
      <div className="p-4 flex items-start gap-4">
        {/* Rank */}
        <div className="flex-shrink-0 w-8 text-center pt-1">
          <span className="font-mono text-xs text-muted">#{rank}</span>
          <p className="font-mono text-[10px] text-bg-border">{total - rank + 1}↑</p>
        </div>

        {/* Score Badge */}
        <ScoreBadge score={candidate.ats_score} />

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <h3 className="font-display font-semibold text-white text-base">{candidate.candidate_name}</h3>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                {candidate.current_title && (
                  <span className="flex items-center gap-1 text-xs text-soft">
                    <Briefcase size={11} className="text-muted" />{candidate.current_title}
                  </span>
                )}
                {candidate.experience_years != null && (
                  <span className="text-xs font-mono text-cyan-dim">{candidate.experience_years}yr exp</span>
                )}
                {candidate.email && (
                  <span className="flex items-center gap-1 text-xs text-muted">
                    <Mail size={10} />{candidate.email}
                  </span>
                )}
              </div>
            </div>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${REC_STYLES[candidate.recommendation] || REC_STYLES.Maybe}`}>
              {candidate.recommendation}
            </span>
          </div>

          <p className="text-xs text-soft mt-2 leading-relaxed line-clamp-2">{candidate.summary}</p>

          {/* Mini score bars */}
          <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2">
            {Object.entries(breakdown).slice(0, 4).map(([key, val], i) => (
              <ScoreBar key={key} label={BREAKDOWN_LABELS[key] || key} score={val} delay={animDelay + i * 80} />
            ))}
          </div>
        </div>
      </div>

      {/* Expand Toggle */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-4 py-2 border-t border-bg-border flex items-center justify-between text-xs text-muted hover:text-soft hover:bg-bg-hover transition-all"
      >
        <span className="font-mono">{candidate.filename}</span>
        <span className="flex items-center gap-1">
          {open ? 'Collapse' : 'Full breakdown'}
          {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </span>
      </button>

      {/* Expanded Panel */}
      {open && (
        <div className="border-t border-bg-border bg-bg px-5 py-5 grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">

          {/* All Score Bars */}
          <div>
            <p className="text-xs font-display font-semibold text-white mb-3 uppercase tracking-wider">Score Breakdown</p>
            <div className="space-y-3">
              {Object.entries(breakdown).map(([key, val], i) => (
                <ScoreBar key={key} label={BREAKDOWN_LABELS[key] || key} score={val} delay={i * 60} />
              ))}
            </div>
          </div>

          {/* Keywords */}
          <div>
            <p className="text-xs font-display font-semibold text-white mb-3 uppercase tracking-wider">Keywords</p>
            <div className="mb-3">
              <p className="text-xs text-green-ats/70 mb-1.5 flex items-center gap-1"><Check size={10} /> Matched ({candidate.matched_keywords?.length || 0})</p>
              <div className="flex flex-wrap gap-1.5">
                {candidate.matched_keywords?.map(k => (
                  <span key={k} className="text-xs bg-green-glow border border-green-ats/20 text-green-ats px-2 py-0.5 rounded font-mono">{k}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-red-ats/70 mb-1.5 flex items-center gap-1"><X size={10} /> Missing ({candidate.missing_keywords?.length || 0})</p>
              <div className="flex flex-wrap gap-1.5">
                {candidate.missing_keywords?.map(k => (
                  <span key={k} className="text-xs bg-red-ats/10 border border-red-ats/20 text-red-ats px-2 py-0.5 rounded font-mono">{k}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Skills + Strengths/Weaknesses */}
          <div className="space-y-4">
            <div>
              <p className="text-xs font-display font-semibold text-white mb-2 uppercase tracking-wider">Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {candidate.matched_skills?.map(s => (
                  <span key={s} className="text-xs bg-cyan-glow border border-cyan/20 text-cyan px-2 py-0.5 rounded font-mono">{s}</span>
                ))}
                {candidate.missing_skills?.map(s => (
                  <span key={s} className="text-xs bg-bg-border text-muted px-2 py-0.5 rounded font-mono line-through">{s}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-display font-semibold text-white mb-2 uppercase tracking-wider">Strengths</p>
              <ul className="space-y-1">
                {candidate.strengths?.map(s => (
                  <li key={s} className="text-xs text-soft flex items-start gap-1.5">
                    <Check size={10} className="text-green-ats mt-0.5 flex-shrink-0" />{s}
                  </li>
                ))}
              </ul>
            </div>
            {candidate.weaknesses?.length > 0 && (
              <div>
                <p className="text-xs font-display font-semibold text-white mb-2 uppercase tracking-wider">Gaps</p>
                <ul className="space-y-1">
                  {candidate.weaknesses.map(w => (
                    <li key={w} className="text-xs text-soft flex items-start gap-1.5">
                      <X size={10} className="text-red-ats mt-0.5 flex-shrink-0" />{w}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}