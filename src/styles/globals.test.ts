import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(fileURLToPath(new URL('./globals.css', import.meta.url)), 'utf8')

describe('frozen UI geometry', () => {
  it('keeps target highlight shorter than the reading line', () => {
    expect(css).toMatch(/\.reader-target\s*\{[^}]*line-height:\s*1\.25;/s)
    expect(css).toMatch(/\.reader-target\s*\{[^}]*padding-block:\s*0;/s)
  })

  it('uses exact more-menu widths and geometric centering', () => {
    expect(css).toMatch(/\.reader-menu\s*\{[^}]*min-width:\s*132px;[^}]*width:\s*132px;/s)
    expect(css).toMatch(/\.pack-row__actions\s*\{[^}]*min-width:\s*68px;[^}]*width:\s*68px;/s)
    expect(css).toMatch(/\.menu-surface \.menu-item\s*\{[^}]*display:\s*grid;[^}]*place-items:\s*center;[^}]*padding:\s*var\(--space-2\) 0;/s)
  })

  it('places pronunciation under the word with a four-pixel gap', () => {
    expect(css).toMatch(/\.definition-overlay__meta\s*\{[^}]*flex-direction:\s*column;[^}]*gap:\s*var\(--space-1\);/s)
  })

  it('uses twelve-pixel module gaps in word list and contents', () => {
    expect(css).toMatch(/\.reader-drawer__search\s*\{[^}]*margin:\s*var\(--space-3\) 0;/s)
    expect(css).toMatch(/\.reader-drawer__header \+ \.reader-drawer__list\s*\{[^}]*margin-top:\s*var\(--space-3\);/s)
  })

  it('uses compact and expanded desktop search heights with internal result scrolling', () => {
    expect(css).toMatch(/\.search-overlay\s*\{[^}]*height:\s*152px;[^}]*overflow:\s*hidden;/s)
    expect(css).toMatch(/\.search-overlay--expanded\s*\{[^}]*height:\s*min\(360px,\s*calc\(100vh - 32px\)\);/s)
    expect(css).toMatch(/\.search-overlay__results\s*\{[^}]*overflow-y:\s*auto;/s)
  })

  it('removes close-x styling from the overlay system', () => {
    expect(css).not.toMatch(/\.sheet-close/)
  })

  it('centers only the library empty-state group vertically', () => {
    expect(css).toMatch(/\.empty-state--library-empty\s*\{[^}]*align-content:\s*center;[^}]*display:\s*grid;[^}]*min-height:\s*calc\(100dvh - 152px\);[^}]*padding:\s*0;/s)
    expect(css).toMatch(/@media \(max-width: 600px\)[\s\S]*?\.empty-state--library-empty\s*\{[^}]*min-height:\s*calc\(100dvh - 136px\);/s)
  })

  it('halves the visual gap below the library heading without changing the section top gap', () => {
    expect(css).toMatch(/\.library-section\s*\{[^}]*padding-top:\s*var\(--space-7\);/s)
    expect(css).toMatch(/\.library-section h1\s*\{[^}]*margin:\s*0 0 var\(--space-1\);/s)
  })
})
