import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Link, Terminal, X } from 'lucide-react'
import Prism from 'prismjs'
import 'prismjs/components/prism-jsx'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-tsx'
import 'prismjs/components/prism-bash'

export function CopyButton({ value, link = false }: { value: string; link?: boolean }) {
  const [status, setStatus] = useState<'idle' | 'success' | 'failed'>('idle')
  const timer = useRef<number>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setStatus('success')
    } catch {
      setStatus('failed')
    }
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus('idle'), 2000)
  }
  const Icon = status === 'success' ? Check : status === 'failed' ? X : link ? Link : Copy
  const label = status === 'success' ? 'Copied!' : status === 'failed' ? 'Copy failed' : link ? 'Copy link' : 'Copy code'
  return <button onClick={copy} aria-live="polite" aria-label={label} className={link ? 'action' : 'icon copy'}>
    <Icon size={16}/>{link ? label : status !== 'idle' && <span>{label}</span>}
  </button>
}

export function Code({ source, language }: { source: string; language: 'tsx' | 'vue' | 'css' | 'bash' }) {
  const html = Prism.highlight(source, Prism.languages[language === 'vue' ? 'markup' : language], language)
  return <div className="code">
    <CopyButton value={source}/>
    <pre tabIndex={0}><code dangerouslySetInnerHTML={{__html: html}}/></pre>
  </div>
}

const managers = { npm: 'npm install', pnpm: 'pnpm add', yarn: 'yarn add', bun: 'bun add' }

export function Install({ vue }: { vue: boolean }) {
  const [manager, setManager] = useState<keyof typeof managers>('npm')
  const pkg = vue ? 'animated-dialog-vue' : 'animated-dialog-react'
  return <section id="installation" tabIndex={-1}>
    <div className="section-title"><h2>Installation</h2><span className="soon">Coming soon</span></div>
    <div className="terminal">
      <div className="managers" role="group" aria-label="Package manager">
        {(Object.keys(managers) as (keyof typeof managers)[]).map(m =>
          <button key={m} onClick={() => setManager(m)} aria-pressed={m === manager}>{m}</button>)}
        <CopyButton value={managers[manager] + ' ' + pkg}/>
      </div>
      <div className="command"><Terminal size={17}/><code>{managers[manager]} <span>{pkg}</span></code></div>
    </div>
    <p>Requires {vue ? 'Vue 3.5 or later' : 'React 18.2 or 19'}. The package will be available on npm soon.</p>
  </section>
}
