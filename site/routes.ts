export const frameworks = ['react', 'vue'] as const
export type Framework = typeof frameworks[number]
export const pages = ['docs', 'examples', 'skills'] as const
export type Page = typeof pages[number]
export type Route = { framework: Framework; page: Page; hash: string }

export function pagePath(framework: Framework, page: Page) {
  return page === 'docs' ? `/${framework}` : `/${framework}/${page}`
}

export function pageTitle(framework: Framework, page: Page) {
  const name = framework === 'vue' ? 'Vue' : 'React'
  if (page === 'docs') return `AnimatedDialog for ${name}`
  return `${page === 'examples' ? 'Examples' : 'Skills'} for ${name} · AnimatedDialog`
}

export function readRoute(): Route {
  const [, first, second] = location.pathname.split('/')
  const framework = first === 'vue' ? 'vue' : 'react'
  const page = pages.find(page => page === second) ?? 'docs'
  const legacyExamples = page === 'docs' && location.hash === '#examples'
  return {
    framework,
    page: legacyExamples ? 'examples' : page,
    hash: legacyExamples ? '' : location.hash,
  }
}
