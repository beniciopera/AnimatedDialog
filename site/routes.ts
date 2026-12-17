export const frameworks = ['react', 'vue'] as const
export type Framework = typeof frameworks[number]
export type Page = 'docs' | 'examples'
export type Route = { framework: Framework; page: Page; hash: string }

export function pagePath(framework: Framework, page: Page) {
  return `/${framework}${page === 'examples' ? '/examples' : ''}`
}

export function readRoute(): Route {
  const [, first, second] = location.pathname.split('/')
  const framework = first === 'vue' ? 'vue' : 'react'
  const legacyExamples = second !== 'examples' && location.hash === '#examples'
  return {
    framework,
    page: second === 'examples' || legacyExamples ? 'examples' : 'docs',
    hash: legacyExamples ? '' : location.hash,
  }
}
