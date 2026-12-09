import { useEffect, useState } from 'react'
import { Activities } from './components/Activities'
import { BuildStamp } from './components/BuildStamp'
import { Contact } from './components/Contact'
import { Education } from './components/Education'
import { Hero } from './components/Hero'
import { Projects } from './components/Projects'
import { SkillMap } from './components/SkillMap'
import { content, DEFAULT_LANG, isLang } from './content'
import type { Lang } from './types'

const KEY = 'lang'

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    return isLang(saved) ? saved : DEFAULT_LANG
  } catch {
    return DEFAULT_LANG
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang)
  const data = content[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(KEY, lang)
    } catch {
      // Private mode or blocked storage: the choice just won't be remembered.
    }
  }, [lang])

  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      <Hero data={data} onLangChange={setLang} />
      <main key={lang} className="page">
        <Projects data={data} />
        <SkillMap data={data} />
        <Activities data={data} />
        <Education data={data} />
        <Contact data={data} />
      </main>
      <footer className="footer">
        <p>{data.ui.footer}</p>
        <BuildStamp />
      </footer>
    </>
  )
}
