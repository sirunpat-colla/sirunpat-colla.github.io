import { Activities } from './components/Activities'
import { Contact } from './components/Contact'
import { Education } from './components/Education'
import { Hero } from './components/Hero'
import { Learning } from './components/Learning'
import { Projects } from './components/Projects'
import { SkillMap } from './components/SkillMap'
import { data } from './data'

export default function App() {
  return (
    <>
      <Hero data={data} />
      <main>
        <Projects data={data} />
        <SkillMap data={data} />
        <Activities data={data} />
        <Learning data={data} />
        <Education data={data} />
        <Contact data={data} />
      </main>
    </>
  )
}
