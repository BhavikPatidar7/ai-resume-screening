import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
// import { Sparkles, Loader2, RotateCcw, ChevronRight, Cpu } from 'lucide-react'
// import JobDescription from './components/JobDescription'
// import ResumeUpload from './components/ResumeUpload'
// import ResultsPanel from './components/ResultsPanel'
import { Cpu, AlertCircle } from 'lucide-react'
import UploadForm from './components/UploadForm'
import ResultsView from './components/ResultsView'
 
function App() {
 const [results, setResults] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
 
  const handleSubmit = async (jd, files) => {
    setLoading(true)
    setError(null)
    setResults(null)
 
    const form = new FormData()
    form.append('job_description', jd)
    files.forEach(f => form.append('resumes', f))
 
    try {
      // const res = await fetch('/api/ats-score', { method: 'POST', body: form })
      const res = await fetch('http://127.0.0.1:8000/api/ats-score', { method: 'POST', body: form })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Server error — check your backend.')
      }
      const data = await res.json()
      setResults(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }
  const handleReset = () => {
    setResults(null)
    setError(null)
    setJobDescription('')
    setResumeFiles([])
  }
  return (
      <div className="min-h-screen bg-bg text-soft">
 
      {/* Nav */}
      <nav className="glass border-b border-bg-border sticky top-0 z-50 px-6 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan/10 border border-cyan/20 flex items-center justify-center">
              <Cpu size={15} className="text-cyan" />
            </div>
            <span className="font-display font-bold text-white text-base">ATS Scorer</span>
            <span className="font-mono text-xs text-muted border border-bg-border rounded px-1.5 py-0.5">v2.0</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-ats animate-pulse-slow" />
            <span className="text-xs font-mono text-muted">Gemini 2.0 Flash</span>
          </div>
        </div>
      </nav>
 
      {/* Content */}
      <main className="px-4 pb-16 pt-4">
 
        {/* Error Banner */}
        {error && (
          <div className="max-w-3xl mx-auto mb-4 p-4 bg-red-ats/10 border border-red-ats/30 rounded-xl flex items-start gap-3 animate-fade-in">
            <AlertCircle size={16} className="text-red-ats flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-ats">Error</p>
              <p className="text-xs text-red-ats/70 mt-0.5">{error}</p>
            </div>
          </div>
        )}
 
        {!results ? (
          <UploadForm onSubmit={handleSubmit} loading={loading} />
        ) : (
          <ResultsView data={results} onReset={() => { setResults(null); setError(null) }} />
        )}
      </main>
 
      {/* Footer */}
      <footer className="border-t border-bg-border py-4 text-center">
        <p className="text-xs font-mono text-muted">ATS Scorer · FastAPI + React + Gemini 2.0 Flash</p>
      </footer>
    </div>
  )
}

export default App
