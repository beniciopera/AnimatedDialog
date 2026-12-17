import { lazy, Suspense, useId, useState } from 'react'
import { ChevronDown, CodeXml, Expand } from 'lucide-react'
import { AnimatedButton, AnimatedDialog } from '../src/react'
import { Code, CopyButton, Install } from './Code'
import { demos, snippet, type Example } from './snippets'
import { Reference } from './Reference'

const FiltersDemo = lazy(() => import('./FiltersDemo'))

export function Demo({ mode }: { mode: 'hero' | Exclude<Example, 'anchored'> }) {
  const trigger = useId()
  const dialog = useId()
  const [open, onOpenChange] = useState(false)
  const state = { open, onOpenChange }
  const hero = mode === 'hero'
  const custom = mode === 'custom'
  const info = demos[hero ? 'centered' : mode]
  const link = location.origin + location.pathname
  return <>
    <AnimatedButton id={trigger} dialogId={dialog} {...state}>
      <button className={hero ? 'launch' : 'action'}>{hero && <Expand size={17}/>}{info.label}</button>
    </AnimatedButton>
    <AnimatedDialog id={dialog} triggerId={trigger} {...state}
      title={hero ? 'Share AnimatedDialog' : info.title}
      dismissableMask
      className={custom ? 'art' : undefined}
      content={custom ? ({ close }) => <>
        <img src="/valley.jpg" alt="Blue mountain ranges" width={2172} height={724} loading="lazy" />
        <div><h2>{info.title}</h2><p>{info.body}</p><button className="action" onClick={close}>Done</button></div>
      </> : undefined}>
      {hero ? <>
        <p>Share a link to the {location.pathname.startsWith('/vue') ? 'Vue' : 'React'} documentation.</p>
        <div className="share">
          <input aria-label="Documentation link" value={link} readOnly onFocus={e => e.target.select()}/>
          <CopyButton value={link} link/>
        </div>
      </> : <p>{info.body}</p>}
    </AnimatedDialog>
  </>
}

export const examples = [
  ['centered', 'Centered', 'Open a dialog in the middle of the viewport. Press Escape or click the backdrop to close it.'],
  ['anchored', 'Anchored', 'The Filters button expands to the left when space allows. Use the checkboxes to filter by status.'],
  ['custom', 'Custom content', 'Replace the entire panel and wire up your own close button. Use your own image in place of /valley.jpg.'],
] as const

export function Documentation({ vue }: { vue: boolean }) {
  const language = vue ? 'vue' : 'tsx'
  return <>
    <Install vue={vue}/>
    <section id="usage" tabIndex={-1}>
      <h2>Usage</h2>
      <p>Import the components and stylesheet. Connect the button and dialog with a pair of unique IDs and share {vue ? <code>v-model:open</code> : <><code>open</code> and <code>onOpenChange</code></>} between them.</p>
      <Code source={snippet(vue, 'centered')} language={language}/>
      <p>Use a single button inside <code>AnimatedButton</code>. If you use a custom component, forward its attributes and click events to the native button.</p>
    </section>
    <Reference vue={vue}/>
  </>
}

export function Examples({ vue }: { vue: boolean }) {
  return examples.map(([mode, heading, intro]) => <section key={mode} id={mode} tabIndex={-1}>
    <h2>{heading}</h2>
    <p>{intro}</p>
    <div className="example">
      <div className="preview">
        {mode === 'anchored' ? <Suspense fallback={null}><FiltersDemo/></Suspense> : <Demo mode={mode}/>}
      </div>
      <details>
        <summary><CodeXml size={17}/> View code <ChevronDown size={16}/></summary>
        <Code language={vue ? 'vue' : 'tsx'} source={snippet(vue, mode)}/>
      </details>
    </div>
  </section>)
}
