import React from 'react'
import { FileText, Sparkles } from 'lucide-react'

export default function JobDescription({ value, onChange, disabled }) {
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0

  return (
    <div className="bg-white border border-paper-warm rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 bg-ink rounded-lg flex items-center justify-center flex-shrink-0">
          <FileText size={16} className="text-white" />
        </div>
        <div>
          <h2 className="font-display font-semibold text-ink text-lg leading-tight">Job Description</h2>
          <p className="text-xs text-ink-muted font-body mt-0.5">Paste the full JD for best results</p>
        </div>
      </div>

      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder={`Paste the job description here…\n\nInclude:\n• Role title & responsibilities\n• Required skills & qualifications\n• Experience level expected\n• Nice-to-haves`}
          className="w-full h-64 px-4 py-3 text-sm font-body text-ink bg-paper rounded-xl border border-paper-warm 
                     focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 
                     resize-none placeholder-ink-muted/50 transition-all duration-200
                     disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          {wordCount > 0 && (
            <span className="text-xs font-mono text-ink-muted bg-paper-warm px-2 py-0.5 rounded-full">
              {wordCount} words
            </span>
          )}
        </div>
      </div>

      {wordCount < 50 && wordCount > 0 && (
        <p className="mt-2 text-xs text-amber-text flex items-center gap-1">
          <Sparkles size={11} />
          Add more detail for better matching accuracy
        </p>
      )}

      {wordCount >= 50 && (
        <p className="mt-2 text-xs text-jade flex items-center gap-1">
          <Sparkles size={11} />
          Great! Detailed JD improves shortlisting precision
        </p>
      )}
    </div>
  )
}