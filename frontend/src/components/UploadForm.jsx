import React, { useRef, useState } from 'react'
import { FileText, Upload, X, Loader2, Zap, ChevronRight } from 'lucide-react'

function FileChip({ file, onRemove, disabled }) {
  const kb = (file.size / 1024).toFixed(0)
  return (
    <div className="flex items-center gap-2 bg-bg-hover border border-bg-border rounded-lg px-3 py-2 group">
      <FileText size={13} className="text-cyan-dim flex-shrink-0" />
      <span className="text-xs font-mono text-soft truncate max-w-[160px]">{file.name}</span>
      <span className="text-xs text-muted ml-auto">{kb}KB</span>
      <button
        onClick={() => onRemove(file)}
        disabled={disabled}
        className="ml-1 text-muted hover:text-red-ats transition-colors disabled:opacity-30"
      >
        <X size={12} />
      </button>
    </div>
  )
}

export default function UploadForm({ onSubmit, loading }) {
  const [jd, setJd] = useState('')
  const [files, setFiles] = useState([])
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef()

  const addFiles = (newFiles) => {
    const pdfs = Array.from(newFiles).filter(f => f.name.endsWith('.pdf'))
    setFiles(prev => {
      const existing = new Set(prev.map(f => f.name + f.size))
      return [...prev, ...pdfs.filter(f => !existing.has(f.name + f.size))]
    })
  }

  const removeFile = (file) => setFiles(prev => prev.filter(f => f !== file))

  const canSubmit = jd.trim().length > 20 && files.length > 0 && !loading

  const handleSubmit = () => {
    if (canSubmit) onSubmit(jd, files)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">

      {/* Header */}
      <div className="text-center pt-8 pb-2">
        <div className="inline-flex items-center gap-2 border border-cyan/20 bg-cyan-glow rounded-full px-4 py-1.5 mb-5">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse-slow" />
          <span className="text-xs font-mono text-cyan tracking-widest uppercase">ATS Engine v2</span>
        </div>
        <h1 className="font-display text-3xl font-bold text-white mb-2">
          Resume <span className="text-cyan">ATS Scorer</span>
        </h1>
        <p className="text-sm text-soft max-w-md mx-auto">
          Upload multiple resumes — get ATS scores ranked in ascending order with full breakdown
        </p>
      </div>

      {/* Job Description */}
      <div className="bg-bg-card border border-bg-border rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-md bg-cyan/10 border border-cyan/20 flex items-center justify-center">
            <FileText size={12} className="text-cyan" />
          </div>
          <span className="text-sm font-display font-semibold text-white">Job Description</span>
          <span className="ml-auto text-xs font-mono text-muted">{jd.trim().split(/\s+/).filter(Boolean).length} words</span>
        </div>
        <textarea
          value={jd}
          onChange={e => setJd(e.target.value)}
          disabled={loading}
          placeholder="Paste the full job description here — role, responsibilities, required skills, qualifications..."
          className="w-full h-52 bg-bg border border-bg-border rounded-xl px-4 py-3 text-sm text-soft placeholder-muted/50 
                     focus:outline-none focus:border-cyan/40 focus:ring-1 focus:ring-cyan/20 
                     resize-none transition-all duration-200 font-body disabled:opacity-40"
        />
      </div>

      {/* Resume Upload */}
      <div className="bg-bg-card border border-bg-border rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-md bg-green-glow border border-green-ats/20 flex items-center justify-center">
            <Upload size={12} className="text-green-ats" />
          </div>
          <span className="text-sm font-display font-semibold text-white">Resumes</span>
          {files.length > 0 && (
            <span className="ml-auto font-mono text-xs bg-green-glow text-green-ats border border-green-ats/20 px-2 py-0.5 rounded-full">
              {files.length} PDF{files.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Drop Zone */}
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); if (!loading) addFiles(e.dataTransfer.files) }}
          onClick={() => !loading && inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-7 text-center cursor-pointer transition-all duration-200
            ${dragging ? 'border-green-ats bg-green-glow' : 'border-bg-border hover:border-cyan/30 hover:bg-bg-hover'}
            ${loading ? 'opacity-40 cursor-not-allowed' : ''}`}
        >
          <input ref={inputRef} type="file" accept=".pdf" multiple className="hidden"
            onChange={e => addFiles(e.target.files)} disabled={loading} />
          <Upload size={24} className={`mx-auto mb-2 ${dragging ? 'text-green-ats' : 'text-muted'}`} />
          <p className="text-sm font-body text-soft">
            {dragging ? 'Drop PDF files here' : 'Drag & drop PDFs or click to browse'}
          </p>
          <p className="text-xs text-muted mt-1">PDF files only · Multiple files supported</p>
        </div>

        {/* File List */}
        {files.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {files.map((f, i) => (
              <FileChip key={i} file={f} onRemove={removeFile} disabled={loading} />
            ))}
          </div>
        )}
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={!canSubmit}
        className={`w-full py-3.5 rounded-xl font-display font-semibold text-sm flex items-center justify-center gap-2.5 transition-all duration-200
          ${canSubmit
            ? 'bg-cyan text-bg hover:bg-cyan-dim shadow-glow-cyan hover:-translate-y-0.5 active:translate-y-0'
            : 'bg-bg-card border border-bg-border text-muted cursor-not-allowed'}`}
      >
        {loading ? (
          <><Loader2 size={16} className="animate-spin" /> Scoring {files.length} resume{files.length > 1 ? 's' : ''}…</>
        ) : (
          <><Zap size={16} /> Run ATS Scoring <ChevronRight size={15} /></>
        )}
      </button>
    </div>
  )
}