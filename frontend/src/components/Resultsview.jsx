import React, { useState, useMemo } from 'react'
import { ArrowUpDown, ArrowUp, ArrowDown, RotateCcw, Download } from 'lucide-react'
import CandidateCard from './CandidateCard'

const FILTERS = ['All', 'Shortlist', 'Maybe', 'Reject']

function StatCard({ label, value, color }) {
  return (
    <div className="bg-bg-card border border-bg-border rounded-xl px-4 py-3 text-center">
      <p className={`font-mono font-bold text-2xl ${color}`}>{value}</p>
      <p className="text-xs text-muted mt-0.5">{label}</p>
    </div>
  )
}

export default function ResultsView({ data, onReset }) {
  const [sortAsc, setSortAsc] = useState(true)  // default ascending
  const [filter, setFilter] = useState('All')

  const filtered = useMemo(() => {
    let list = filter === 'All' ? [...data.results] : data.results.filter(r => r.recommendation === filter)
    list.sort((a, b) => sortAsc
      ? a.ats_score - b.ats_score   // ascending
      : b.ats_score - a.ats_score   // descending
    )
    return list
  }, [data.results, sortAsc, filter])

  const exportCSV = () => {
    const headers = ['Rank', 'Name', 'File', 'ATS Score', 'Recommendation', 'Experience', 'Email', 'Keyword Match', 'Skills Match', 'Experience Match', 'Education Match', 'Format Score']
    const rows = filtered.map((c, i) => [
      i + 1,
      c.candidate_name,
      c.filename,
      c.ats_score,
      c.recommendation,
      c.experience_years ?? '',
      c.email ?? '',
      c.score_breakdown?.keyword_match ?? '',
      c.score_breakdown?.skills_match ?? '',
      c.score_breakdown?.experience_match ?? '',
      c.score_breakdown?.education_match ?? '',
      c.score_breakdown?.format_score ?? '',
    ])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'ats_scores.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-4xl mx-auto">

      {/* Stats */}
      <div className="grid grid-cols-5 gap-3 mb-6">
        <StatCard label="Total" value={data.total} color="text-white" />
        <StatCard label="Avg Score" value={data.avg_score} color="text-cyan" />
        <StatCard label="Top Score" value={data.top_score} color="text-white" />
        <StatCard label="Shortlisted" value={data.shortlisted} color="text-green-ats" />
        <StatCard label="Rejected" value={data.rejected} color="text-red-ats" />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        {/* Filter tabs */}
        <div className="flex bg-bg-card border border-bg-border rounded-xl p-1 gap-1">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150
                ${filter === f ? 'bg-cyan text-bg' : 'text-muted hover:text-soft'}`}
            >
              {f}
              {f !== 'All' && (
                <span className="ml-1 opacity-60">
                  ({f === 'Shortlist' ? data.shortlisted : f === 'Maybe' ? data.maybe : data.rejected})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Sort toggle */}
        <button
          onClick={() => setSortAsc(!sortAsc)}
          className="flex items-center gap-1.5 px-3 py-2 bg-bg-card border border-bg-border rounded-xl text-xs text-soft hover:text-white hover:border-cyan/30 transition-all"
        >
          {sortAsc ? <ArrowUp size={13} className="text-cyan" /> : <ArrowDown size={13} className="text-cyan" />}
          <span className="font-mono">{sortAsc ? 'Ascending' : 'Descending'}</span>
        </button>

        <div className="ml-auto flex gap-2">
          {/* Export CSV */}
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-2 bg-bg-card border border-bg-border rounded-xl text-xs text-soft hover:text-white hover:border-cyan/30 transition-all"
          >
            <Download size={13} /> Export CSV
          </button>

          {/* Reset */}
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 px-3 py-2 bg-bg-card border border-bg-border rounded-xl text-xs text-soft hover:text-white hover:border-red-ats/30 transition-all"
          >
            <RotateCcw size={13} /> New Run
          </button>
        </div>
      </div>

      {/* Sort label */}
      <p className="text-xs text-muted font-mono mb-3">
        {filtered.length} candidate{filtered.length !== 1 ? 's' : ''} · sorted by ATS score {sortAsc ? '↑ lowest first' : '↓ highest first'}
      </p>

      {/* Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-muted text-sm">No candidates match this filter</div>
        ) : filtered.map((c, i) => (
          <CandidateCard
            key={`${c.filename}-${i}`}
            candidate={c}
            rank={i + 1}
            total={filtered.length}
            animDelay={i * 50}
          />
        ))}
      </div>

      {/* Errors */}
      {data.errors?.length > 0 && (
        <div className="mt-5 p-4 bg-red-ats/10 border border-red-ats/20 rounded-xl">
          <p className="text-xs font-semibold text-red-ats mb-2">Processing Errors</p>
          {data.errors.map((e, i) => (
            <p key={i} className="text-xs text-red-ats/70 font-mono">{e.filename}: {e.error}</p>
          ))}
        </div>
      )}
    </div>
  )
}