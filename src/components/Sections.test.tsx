import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '../App'
import { data } from '../data'
import { Activities } from './Activities'
import { Education } from './Education'
import { Learning } from './Learning'

describe('Activities', () => {
  it('shows OIC InsurTech as Top 50 Finalist', () => {
    render(<Activities data={data} />)
    const item = screen.getByRole('heading', { name: /OIC InsurTech/ }).closest('li')!
    expect(item).toHaveTextContent('Top 50 Finalist')
  })

  it('does not claim a ranking, prize or win for the CTF activities', () => {
    render(<Activities data={data} />)
    for (const name of [/Storm Tiger/, /Cyber Security Camp/]) {
      const item = screen.getByRole('heading', { name }).closest('li')!
      expect(item.textContent).not.toMatch(/รางวัล|อันดับ|ชนะ|แชมป์/)
    }
  })
})

describe('Learning', () => {
  it('lists GitHub Actions as something still being learned', () => {
    render(<Learning data={data} />)
    expect(screen.getByRole('heading', { level: 2, name: /กำลังเรียนอยู่/ })).toBeInTheDocument()
    expect(screen.getByText(/GitHub Actions/)).toBeInTheDocument()
  })
})

describe('Education', () => {
  it('shows GPAX 3.27 and the expected graduation year', () => {
    render(<Education data={data} />)
    expect(screen.getByText(/3\.27/)).toBeInTheDocument()
    expect(screen.getByText(/2028/)).toBeInTheDocument()
  })

  it('shows the AWS certificate with the agreed wording', () => {
    render(<Education data={data} />)
    const want =
      'AWS Generative AI Foundation Program · KIRO Challenge, Certificate of Achievement · ERT · พ.ย. 2026'
    const items = within(screen.getByRole('list', { name: 'ใบเซอร์' })).getAllByRole('listitem')
    expect(items.map((li) => li.textContent)).toContain(want)
  })
})

describe('App', () => {
  it('renders the sections in the agreed order with numbers 01 to 06', () => {
    render(<App />)
    const titles = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent ?? '')
    const keys = ['งานที่ผมภูมิใจ', 'แผนผังทักษะ', 'กิจกรรม', 'กำลังเรียนอยู่', 'การศึกษา', 'ติดต่อ']
    expect(titles).toHaveLength(keys.length)
    keys.forEach((k, i) => {
      expect(titles[i]).toContain(k)
      expect(titles[i]).toContain(`0${i + 1}`)
    })
  })
})
