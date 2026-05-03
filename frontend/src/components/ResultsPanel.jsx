import React, { useState } from 'react'
import { CheckCircle, AlertCircle, XCircle, ChevronDown, ChevronUp, Star, Zap, Target, TrendingUp } from 'lucide-react'

function ScoreRing({ score }) {
  const color = score >= 75 ? '#16a37a' : score >= 50 ? '#d97706' : '#dc2626'
  return (
    <div className="relative w-16 h-16 flex-shrink-0">
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r="22" fill="none" stroke="#ede9e0" strokeWidth="5" />
        <circle
          cx="28" cy="28" r="22" fill="none"
          stroke={color} strokeWidth="5"
          strokeDasharray={`${(score / 100) * 138.2} 138.2`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.8s ease-out' }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-mono font-bold text-ink">
        {score}
      </span>
    </div>
  )
}

function Badge({ recommendation }) {
  const config = {
    Shortlist: { bg: 'bg-jade-light', text: 'text-jade', icon: CheckCircle, label: 'Shortlist' },
    Maybe: { bg: 'bg-amber-soft', text: 'text-amber-text', icon: AlertCircle, label: 'Maybe' },
    Reject: { bg: 'bg-rose-soft', text: 'text-rose-text', icon: XCircle, label: 'Reject' },
  }
  const c = config[recommendation] || config.Maybe
  const Icon = c.icon
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${c.bg} ${c.text}`}>
      <Icon size={11} />
      {c.label}
    </span>
  )
}

function CandidateCard({ candidate, index }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      className="bg-white border border-paper-warm rounded-2xl overflow-hidden card-hover animate-slide-up"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Header */}
      <div className="p-5 flex items-start gap-4">
        <ScoreRing score={candidate.overall_score} />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <h3 className="font-display font-semibold text-ink text-base">{candidate.candidate_name}</h3>
              <p className="text-xs text-ink-muted font-body mt-0.5 truncate">{candidate.filename}</p>
            </div>
            <Badge recommendation={candidate.recommendation} />
          </div>
          <p className="text-sm text-ink-muted mt-2 leading-relaxed line-clamp-2">{candidate.match_summary}</p>
        </div>
      </div>

      {/* Quick Chips */}
      <div className="px-5 pb-3 flex flex-wrap gap-2">
        {candidate.experience_years != null && (
          <span className="text-xs bg-paper border border-paper-warm text-ink-muted px-2.5 py-1 rounded-full font-body">
            {candidate.experience_years}y exp
          </span>
        )}
        {candidate.key_skills_matched?.slice(0, 4).map(s => (
          <span key={s} className="text-xs bg-jade-light text-jade px-2.5 py-1 rounded-full font-body">{s}</span>
        ))}
        {candidate.key_skills_missing?.slice(0, 2).map(s => (
          <span key={s} className="text-xs bg-rose-soft text-rose-text px-2.5 py-1 rounded-full font-body line-through opacity-70">{s}</span>
        ))}
      </div>

      {/* Expand Toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-2.5 border-t border-paper-warm text-xs text-ink-muted flex items-center justify-center gap-1.5 hover:bg-paper transition-colors font-medium"
      >
        {expanded ? <><ChevronUp size={13} /> Less detail</> : <><ChevronDown size={13} /> Full analysis</>}
      </button>

      {/* Expanded Detail */}
      {expanded && (
        <div className="px-5 py-4 bg-paper border-t border-paper-warm grid grid-cols-1 md:grid-cols-2 gap-5 animate-fade-in">
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <TrendingUp size={13} className="text-jade" />
              <span className="text-xs font-semibold text-ink uppercase tracking-wider">Strengths</span>
            </div>
            <ul className="space-y-1.5">
              {candidate.strengths?.map(s => (
                <li key={s} className="text-xs text-ink-muted flex items-start gap-1.5">
                  <span className="text-jade mt-0.5">✓</span> {s}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Target size={13} className="text-accent" />
              <span className="text-xs font-semibold text-ink uppercase tracking-wider">Gaps</span>
            </div>
            <ul className="space-y-1.5">
              {candidate.gaps?.length ? candidate.gaps.map(g => (
                <li key={g} className="text-xs text-ink-muted flex items-start gap-1.5">
                  <span className="text-accent mt-0.5">✗</span> {g}
                </li>
              )) : <li className="text-xs text-ink-muted italic">No major gaps identified</li>}
            </ul>
          </div>
          <div className="md:col-span-2">
            <div className="flex items-center gap-1.5 mb-2">
              <Zap size={13} className="text-ink-muted" />
              <span className="text-xs font-semibold text-ink uppercase tracking-wider">All Skills Matched</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {candidate.key_skills_matched?.map(s => (
                <span key={s} className="text-xs bg-jade-light text-jade px-2 py-0.5 rounded font-mono">{s}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ResultsPanel({ data }) {
  const [filter, setFilter] = useState('All')

  if (!data) return null

  const tabs = [
    { label: 'All', count: data.total_processed },
    { label: 'Shortlist', count: data.shortlisted },
    { label: 'Maybe', count: data.maybe },
    { label: 'Reject', count: data.rejected },
  ]

  const filtered = filter === 'All'
    ? data.results
    : data.results.filter(r => r.recommendation === filter)

  return (
    <div className="animate-slide-up">
      {/* Summary Bar */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Shortlisted', count: data.shortlisted, color: 'bg-jade-light', text: 'text-jade' },
          { label: 'Maybe', count: data.maybe, color: 'bg-amber-soft', text: 'text-amber-text' },
          { label: 'Rejected', count: data.rejected, color: 'bg-rose-soft', text: 'text-rose-text' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-2xl p-4 text-center`}>
            <p className={`text-2xl font-display font-bold ${s.text}`}>{s.count}</p>
            <p className={`text-xs font-body ${s.text} mt-0.5`}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {tabs.map(t => (
          <button
            key={t.label}
            onClick={() => setFilter(t.label)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-150
              ${filter === t.label
                ? 'bg-ink text-white'
                : 'bg-white border border-paper-warm text-ink-muted hover:border-ink/30'}`}
          >
            {t.label} <span className="opacity-60 ml-0.5">({t.count})</span>
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-ink-muted text-sm">No candidates in this category</div>
        ) : (
          filtered.map((c, i) => <CandidateCard key={`${c.filename}-${i}`} candidate={c} index={i} />)
        )}
      </div>

      {/* Errors */}
      {data.errors?.length > 0 && (
        <div className="mt-4 p-4 bg-rose-soft border border-rose-200 rounded-xl">
          <p className="text-xs font-semibold text-rose-text mb-2">⚠ Processing Errors</p>
          {data.errors.map((e, i) => (
            <p key={i} className="text-xs text-rose-text/80">{e.filename}: {e.error}</p>
          ))}
        </div>
      )}
    </div>
  )
}