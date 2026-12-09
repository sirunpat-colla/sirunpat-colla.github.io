import { execSync } from 'node:child_process'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

/** One line of git output, or '' when git or the repository is not there. */
function git(args: string): string {
  try {
    return execSync(`git ${args}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return ''
  }
}

// What the footer shows: the commit this build came from, read when the site is built.
const subject = git('log -1 --format=%s')
const build = {
  commit: git('rev-parse --short HEAD') || 'unknown',
  subject: subject.length > 60 ? `${subject.slice(0, 59)}…` : subject,
  date: git('log -1 --format=%cs') || new Date().toISOString().slice(0, 10),
}

export default defineConfig({
  // Relative asset paths so the site also works under /<repo>/ on GitHub Pages.
  base: './',
  plugins: [react()],
  define: { __BUILD__: JSON.stringify(build) },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
