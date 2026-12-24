import { useState } from 'react'
import { AnimatedButton, AnimatedDialog } from '../../src/react/index.js'
import type { PreferredDirection } from '../../src/react/index.js'
import { directions, examples } from '../examples.js'
import type { Example } from '../examples.js'

type Settings = {
  dismissableMask: boolean
  closeOnEscape: boolean
  highPerformance: boolean
  preferredDirection: PreferredDirection
}

function Scenario({ example, settings }: { example: Example; settings: Settings }) {
  const [open, setOpen] = useState(false)
  const triggerId = `${example.id}-trigger`
  const dialogId = `${example.id}-dialog`
  const anchored = example.id === 'anchored'
  const standalone = example.id === 'standalone'

  return (
    <section className="example" aria-labelledby={`${example.id}-name`}>
      <div>
        <h2 id={`${example.id}-name`}>{example.name}</h2>
        <p>{example.description}</p>
      </div>
      {example.id === 'custom' || standalone ? (
        <button className="demo-button" type="button" id={standalone ? undefined : triggerId} aria-haspopup="dialog" aria-controls={dialogId} onClick={() => setOpen(true)}>
          Open
        </button>
      ) : (
        <AnimatedButton id={triggerId} dialogId={dialogId} open={open} onOpenChange={setOpen}>
          <button className="demo-button">Open</button>
        </AnimatedButton>
      )}
      <AnimatedDialog
        {...settings}
        {...(anchored ? { visible: open, onVisibleChange: setOpen } : { open, onOpenChange: setOpen })}
        className="example-dialog"
        id={dialogId}
        triggerId={standalone ? undefined : triggerId}
        animated={!standalone}
        position={anchored ? 'anchored' : 'centered'}
        title={`${example.name} dialog`}
        footer={example.id !== 'custom' ? ({ close }) => <button type="button" onClick={close}>Done</button> : undefined}
      >
        <p>{example.content}</p>
      </AnimatedDialog>
    </section>
  )
}

export function App() {
  const [dismissableMask, setDismissableMask] = useState(false)
  const [closeOnEscape, setCloseOnEscape] = useState(true)
  const [highPerformance, setHighPerformance] = useState(false)
  const [preferredDirection, setPreferredDirection] = useState<PreferredDirection>('auto')
  const settings = { dismissableMask, closeOnEscape, highPerformance, preferredDirection }

  return (
    <main>
      <header className="playground-header">
        <p>React playground</p>
        <h1>AnimatedDialog</h1>
      </header>
      <div className="controls">
        <label>
          Preferred direction
          <select value={preferredDirection} onChange={(event) => setPreferredDirection(event.currentTarget.value as PreferredDirection)}>
            {directions.map(direction => <option key={direction} value={direction}>{direction}</option>)}
          </select>
        </label>
        <label>
          <input type="checkbox" checked={dismissableMask} onChange={(event) => setDismissableMask(event.currentTarget.checked)} />
          Backdrop dismisses
        </label>
        <label>
          <input type="checkbox" checked={closeOnEscape} onChange={(event) => setCloseOnEscape(event.currentTarget.checked)} />
          Escape dismisses
        </label>
        <label>
          <input type="checkbox" checked={highPerformance} onChange={(event) => setHighPerformance(event.currentTarget.checked)} />
          High performance
        </label>
      </div>
      {examples.map(example => <Scenario key={example.id} example={example} settings={settings} />)}
    </main>
  )
}
