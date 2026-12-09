import { Contact } from './components/Contact'
import { Hero } from './components/Hero'
import { data } from './data'

export default function App() {
  return (
    <>
      <Hero data={data} />
      <main>
        <Contact data={data} />
      </main>
    </>
  )
}
