import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/styles/globals.css'), 'utf8')
const wordListDrawer = readFileSync(resolve(process.cwd(), 'src/features/reader/WordListDrawer.tsx'), 'utf8')

function rule(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`, 's'))
  expect(match, `missing CSS rule for ${selector}`).not.toBeNull()
  return match?.[1] ?? ''
}

describe('frozen UI geometry', () => {
  it('keeps target highlight shorter than the reading line', () => {
    const target = rule('.reader-target')
    expect(target).toContain('line-height: 1.25;')
    expect(target).toContain('padding-block: 0;')
  })

  it('uses exact more-menu widths and geometric centering', () => {
    const readerMenu = rule('.reader-menu')
    const packMenu = rule('.pack-row__actions')
    const item = rule('.menu-surface .menu-item')
    expect(readerMenu).toContain('min-width: 132px;')
    expect(readerMenu).toContain('width: 132px;')
    expect(packMenu).toContain('min-width: 68px;')
    expect(packMenu).toContain('width: 68px;')
    expect(item).toContain('display: grid;')
    expect(item).toContain('place-items: center;')
    expect(item).toContain('padding: var(--space-2) 0;')
  })

  it('places pronunciation under the word with a four-pixel gap', () => {
    const meta = rule('.definition-overlay__meta')
    expect(meta).toContain('flex-direction: column;')
    expect(meta).toContain('gap: var(--space-1);')
  })

  it('keeps the desktop definition overlay at 290px while mobile remains 44vh', () => {
    expect(rule('.definition-overlay')).toContain('height: 290px;')
    expect(css).toMatch(/@media \(max-width: 640px\)[\s\S]*?\.sheet-surface\s*\{[^}]*height:\s*44vh;[^}]*max-height:\s*44vh;/s)
  })

  it('uses twelve-pixel visual gaps around the word-list filter without doubling the lower gap', () => {
    expect(rule('.reader-drawer__search')).toContain('margin: var(--space-3) 0;')
    expect(wordListDrawer).toContain('style={{ marginBottom: 0 }}')
    expect(rule('.reader-drawer__list button')).toContain('padding: var(--space-3) 0;')
    expect(rule('.reader-drawer__header + .reader-drawer__list')).toContain('margin-top: var(--space-3);')
  })

  it('uses compact and expanded desktop search heights with internal result scrolling', () => {
    const compact = rule('.search-overlay')
    expect(compact).toContain('height: 152px;')
    expect(compact).toContain('overflow: hidden;')
    expect(rule('.search-overlay--expanded')).toContain('height: min(360px, calc(100vh - 32px));')
    expect(rule('.search-overlay__results')).toContain('overflow-y: auto;')
  })

  it('removes close-x styling from the overlay system', () => {
    expect(css).not.toMatch(/\.sheet-close/)
  })

  it('centers only the library empty-state group vertically', () => {
    const empty = rule('.empty-state--library-empty')
    expect(empty).toContain('align-content: center;')
    expect(empty).toContain('display: grid;')
    expect(empty).toContain('min-height: calc(100dvh - 152px);')
    expect(empty).toContain('padding: 0;')
    expect(css).toMatch(/@media \(max-width: 600px\)[\s\S]*?\.empty-state--library-empty\s*\{[^}]*min-height:\s*calc\(100dvh - 136px\);/s)
  })

  it('halves the visual gap below the library heading without changing the section top gap', () => {
    expect(rule('.library-section')).toContain('padding-top: var(--space-7);')
    expect(rule('.library-section h1')).toContain('margin: 0 0 var(--space-1);')
  })
})
