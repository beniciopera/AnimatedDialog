import { isValidElement } from 'react'
import { Download } from 'lucide-react'
import Markdown, { type Components } from 'react-markdown'
import reactSkill from '../skills/animated-dialog-react/SKILL.md?raw'
import reactDownload from '../skills/animated-dialog-react/SKILL.md?url&no-inline'
import vueSkill from '../skills/animated-dialog-vue/SKILL.md?raw'
import vueDownload from '../skills/animated-dialog-vue/SKILL.md?url&no-inline'
import { Code } from './Code'
import type { Framework } from './routes'

const files = {
  react: { source: reactSkill, url: reactDownload },
  vue: { source: vueSkill, url: vueDownload },
}

const components: Components = {
  pre({ children }) {
    if (isValidElement<{ className?: string; children?: unknown }>(children)) {
      const language = children.props.className?.slice('language-'.length)
      const source = children.props.children
      if (typeof source === 'string' &&
        (language === 'tsx' || language === 'vue' || language === 'css' || language === 'bash')) {
        return <Code source={source.trimEnd()} language={language}/>
      }
    }
    return <pre tabIndex={0}>{children}</pre>
  },
}

export default function Skill({ framework }: { framework: Framework }) {
  const { source, url } = files[framework]
  const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
  return <article className="skill-content">
    <div className="skill-file">
      <div>
        <code>animated-dialog-{framework}/SKILL.md</code>
        <p>Use this path inside your agent’s skills directory.</p>
      </div>
      <a className="action" href={url} download="SKILL.md">
        <Download size={16} aria-hidden="true"/> Download SKILL.md
      </a>
    </div>
    <Markdown components={components} skipHtml>{body}</Markdown>
  </article>
}
