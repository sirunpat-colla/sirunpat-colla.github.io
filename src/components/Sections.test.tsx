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
    expect(items.map((li) => li.querySelector('.cert-line')?.textContent)).toContain(want)
  })

  it('labels the certificate list in English for the English data', () => {
    render(<Education data={dataEn} />)
    expect(screen.getByRole('list', { name: 'Certificates' })).toBeInTheDocument()
  })
})

const CERT_FILE = {
  'oic-insurtech': 'certs/oic-insurtech-award-2026.pdf',
  'cyber-camp': 'certs/cyber-security-camp-2026.jpg',
} as const

describe.each([
  ['th', data],
  ['en', dataEn],
] as const)('Certificate links (%s)', (_lang, d) => {
  it('links the OIC and Cyber Security Camp activities to their certificate files', () => {
    render(<Activities data={d} />)
    for (const [id, href] of Object.entries(CERT_FILE)) {
      const a = d.activities.find((x) => x.id === id)!
      const item = screen.getByRole('heading', { level: 3, name: a.name }).closest('li')!
      const link = within(item).getByRole('link', { name: d.ui.certificate.label(a.name) })
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveTextContent(d.ui.certificate.view)
    }
  })

  it('shows no certificate link where there is no certificate (Storm Tiger CTF)', () => {
    render(<Activities data={d} />)
    const a = d.activities.find((x) => x.id === 'ctf-bootcamp')!
    const item = screen.getByRole('heading', { level: 3, name: a.name }).closest('li')!
    expect(within(item).queryAllByRole('link')).toEqual([])
  })

  it('links the AWS and OIC certificates in the list, and leaves the wording as it was', () => {
    render(<Education data={d} />)
    const items = within(screen.getByRole('list', { name: d.ui.certificatesLabel })).getAllByRole('listitem')
    const want = [
      ['AWS Generative AI Foundation Program', 'certs/aws-kiro-challenge-2026.pdf'],
      ['OIC InsurTech Award 2026', 'certs/oic-insurtech-award-2026.pdf'],
    ]
    for (const [start, href] of want) {
      const li = items.find((x) => x.querySelector('.cert-line')?.textContent?.startsWith(start))!
      const cert = d.certificates.find((c) => c.name.startsWith(start))!
      const link = within(li).getByRole('link', { name: d.ui.certificate.label(cert.name) })
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveTextContent(d.ui.certificate.view)
    }
  })

  it('renders no link for a certificate that has no file', () => {
    const noFiles = { ...d, certificates: d.certificates.map((c) => ({ ...c, href: undefined })) }
    render(<Education data={noFiles} />)
    expect(within(screen.getByRole('list', { name: d.ui.certificatesLabel })).queryAllByRole('link')).toEqual([])
  })
})

describe.each([
  ['th', data],
  ['en', dataEn],
] as const)('Result stamp (%s)', (_lang, d) => {
  it('puts the finalist result on a stamp and gives no other activity one', () => {
    render(<Activities data={d} />)
    const stamps = [...document.querySelectorAll('.activity-result.stamp')]
    expect(stamps.map((s) => s.textContent)).toEqual([d.activities.find((a) => a.id === 'oic-insurtech')!.result])
  })
})
describe('Activities anchors', () => {
  it('gives every activity a card the skill panels can link to', () => {
    const { container } = render(<Activities data={data} />)
    for (const a of data.activities) {
      const card = container.querySelector(`#activity-${a.id}`)
      expect(card, a.id).not.toBeNull()
      expect(within(card as HTMLElement).getByRole('heading', { level: 3, name: a.name })).toBeInTheDocument()
    }
  })
})
