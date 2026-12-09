import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { dataEn, dataTh as data } from '../data'
import { Activities } from './Activities'
import { Education } from './Education'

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

describe('Activities highlights', () => {
  it('marks exactly the agreed phrases and keeps each summary whole', () => {
    render(<Activities data={data} />)
    for (const a of data.activities) {
      const item = screen.getByRole('heading', { level: 3, name: a.name }).closest('li')!
      expect([...item.querySelectorAll('mark')].map((m) => m.textContent), a.name).toEqual(a.highlights)
      expect([...item.querySelectorAll('p')].some((p) => p.textContent === a.summary), a.name).toBe(true)
    }
  })

  it('does not mark the result line', () => {
    render(<Activities data={data} />)
    const item = screen.getByRole('heading', { name: /OIC InsurTech/ }).closest('li')!
    expect(item.querySelector('.activity-result mark')).toBeNull()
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

  it('labels the certificate list in English for the English data', () => {
    render(<Education data={dataEn} />)
    expect(screen.getByRole('list', { name: 'Certificates' })).toBeInTheDocument()
  })
})
