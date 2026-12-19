import { useEffect, useState } from 'react'
import NumberFlow from '@number-flow/react'
import { Download } from 'lucide-react'

const packages = ['animated-dialog-react', 'animated-dialog-vue']
// Both packages were first published on this UTC date.
const firstPublished = Date.parse('2026-12-18')
const day = 24 * 60 * 60 * 1000
const dateString = (timestamp: number) => new Date(timestamp).toISOString().slice(0, 10)

async function lifetimeDownloads(signal: AbortSignal) {
  const today = Date.parse(dateString(Date.now()))
  let total = 0

  // npm's bulk download API accepts at most 365 days per request.
  for (let start = firstPublished; start <= today; start += 365 * day) {
    const end = Math.min(start + 364 * day, today)
    const period = `${dateString(start)}:${dateString(end)}`
    const response = await fetch(`https://api.npmjs.org/downloads/point/${period}/${packages.join(',')}`, { signal })
    if (!response.ok) throw new Error('Could not fetch npm downloads')
    const stats = await response.json()

    for (const name of packages) {
      const downloads = stats[name]?.downloads
      if (!Number.isSafeInteger(downloads) || downloads < 0) throw new Error('Missing npm download count')
      total += downloads
    }
  }

  return total
}

export default function DownloadCount() {
  const [total, setTotal] = useState<number>()

  useEffect(() => {
    const controller = new AbortController()
    lifetimeDownloads(controller.signal)
      .then(setTotal)
      .catch(() => { /* Keep the count hidden if npm is unavailable. */ })
    return () => controller.abort()
  }, [])

  return <div className="download-count" role="status" aria-hidden={total === undefined}
    title="All-time npm downloads for React and Vue combined">
    <span className="sr-only">
      {total?.toLocaleString('en-US')} total npm downloads for React and Vue combined
    </span>
    <Download size={16} aria-hidden="true" />
    <NumberFlow value={total ?? 0} locales="en-US" aria-hidden="true" />
    <span aria-hidden="true">downloads</span>
  </div>
}
