import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// These files are served to anyone with the link, so they must carry nothing
// that the certificate page itself does not show. Compressed image and page
// streams are skipped (random bytes can look like an e-mail address by chance);
// what we guard against is text hidden in the document metadata.
const dir = 'public/certs'
const files = readdirSync(dir).sort()
const bytes = (name: string) => readFileSync(join(dir, name))

const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/
/** PDF text outside streams, with UTF-16 padding bytes removed so a title reads as plain text. */
const metadataText = (pdf: Buffer) =>
  pdf
    .toString('latin1')
    .replace(/stream\r?\n[\s\S]*?endstream/g, 'stream endstream')
    .split('\u0000')
    .join('')
const leaks = (text: string) => ({
  email: EMAIL.test(text),
  author: /\/Author\s*\(\s*[^)\s]/.test(text),
  xmp: /<x:xmpmeta|\/Metadata\b/.test(text),
})

describe('published certificate files', () => {
  it('has the three certificates', () => {
    expect(files).toEqual([
      'aws-kiro-challenge-2026.pdf',
      'cyber-security-camp-2026.jpg',
      'oic-insurtech-award-2026.pdf',
    ])
  })

  it('catches an e-mail address hidden in a UTF-16 title (how the AWS file originally had one)', () => {
    const title = Buffer.from('/Title (þÿ\u0000a\u0000b\u0000@\u0000x\u0000.\u0000c\u0000o)', 'latin1')
    expect(leaks(metadataText(title)).email).toBe(true)
  })

  describe.each(files.filter((f) => f.endsWith('.pdf')))('%s', (name) => {
    it('is a PDF with a descriptive title', () => {
      const text = metadataText(bytes(name))
      expect(text.startsWith('%PDF-')).toBe(true)
      expect(text).toMatch(/\/Title\s*\(/)
      expect(text).not.toMatch(/\.pdf\)/i) // a title that is only a file name
    })

    it('has no e-mail, author name or XMP packet in its metadata', () => {
      expect(leaks(metadataText(bytes(name)))).toEqual({ email: false, author: false, xmp: false })
    })
  })

  it('has a photo with no EXIF or XMP block, small enough for a phone connection', () => {
    const jpg = bytes('cyber-security-camp-2026.jpg')
    const head = jpg.subarray(0, 4096).toString('latin1')
    expect(head).not.toContain('Exif')
    expect(head).not.toContain('http://ns.adobe.com/xap')
    expect(jpg.length).toBeLessThan(500 * 1024)
  })
})
