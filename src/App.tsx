import { Contact } from './components/Contact'
import { Hero } from './components/Hero'
import { Projects } from './components/Projects'
import { data } from './data'

export default function App() {
  return (
    <>
      <Hero data={data} />
      <main>
        <Projects data={data} />
        <Contact data={data} />
      </main>
    </>
  )
}
