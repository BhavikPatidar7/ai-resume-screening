import React, { useRef, useState } from 'react'
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react'

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function ResumeUpload({ files, onChange, disabled }) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFiles = (newFiles) => {
    const pdfs = Array.from(newFiles).filter(f => f.type === 'application/pdf' || f.name.endsWith('.pdf'))
    const merged = [...files]
    pdfs.forEach(f => {
      if (!merged.find(existing => existing.name === f.name && existing.size === f.size)) {
        merged.push(f)
      }
    })
    onChange(merged)
  }

  const removeFile = (idx) => {
    const updated = files.filter((_, i) => i !== idx)
    onChange(updated)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    if (!disabled) handleFiles(e.dataTransfer.files)
  }

  return (
    <div className="bg-white border border-paper-warm rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 bg-accent rounded-lg flex items-center justify-center flex-shrink-0">
          <Upload size={16} className="text-white" />
        </div>
        <div>
          <h2 className="font-display font-semibold text-ink text-lg leading-tight">Resumes</h2>
          <p className="text-xs text-ink-muted font-body mt-0.5">Upload PDF files — batch supported</p>
        </div>
        {files.length > 0 && (
          <span className="ml-auto text-xs font-mono font-medium bg-ink text-white px-2.5 py-1 rounded-full">
            {files.length} file{files.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
          transition-all duration-200 select-none
          ${isDragging ? 'border-accent bg-orange-50' : 'border-paper-warm hover:border-accent/50 hover:bg-paper/50'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={disabled}
        />
        <div className="flex flex-col items-center gap-2">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${isDragging ? 'bg-accent' : 'bg-paper-warm'}`}>
            <Upload size={22} className={isDragging ? 'text-white' : 'text-ink-muted'} />
          </div>
          <div>
            <p className="text-sm font-medium text-ink">
              {isDragging ? 'Drop PDFs here' : 'Drag & drop or click to browse'}
            </p>
            <p className="text-xs text-ink-muted mt-0.5">PDF files only · No size limit</p>
          </div>
        </div>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="mt-4 space-y-2 max-h-56 overflow-y-auto pr-1">
          {files.map((file, idx) => (
            <div
              key={`${file.name}-${idx}`}
              className="flex items-center gap-3 px-3 py-2.5 bg-paper rounded-xl border border-paper-warm animate-fade-in"
              style={{ animationDelay: `${idx * 40}ms` }}
            >
              <div className="w-8 h-8 bg-rose-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <FileText size={14} className="text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink truncate">{file.name}</p>
                <p className="text-xs text-ink-muted">{formatSize(file.size)}</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); removeFile(idx) }}
                disabled={disabled}
                className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-paper-warm text-ink-muted hover:text-ink transition-colors disabled:opacity-40"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}