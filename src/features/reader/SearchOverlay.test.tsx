import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SearchOverlay } from './SearchOverlay'
import { buildSearchIndex, searchPack } from '../../domain/search'
import { validPackInput } from '../../test/fixtures'

describe('SearchOverlay', () => {
  it('shows search results with their source type and preserves the location', () => {
    const onSelect = vi.fn()
    const index = buildSearchIndex(validPackInput)
    render(<SearchOverlay index={index} onClose={vi.fn()} onSelect={onSelect} />)

    fireEvent.change(screen.getByRole('textbox', { name: '搜索词包' }), { target: { value: 'took part' } })

    const result = screen.getByRole('button', { name: /英文.*took part/i })
    fireEvent.click(result)

    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ type: 'en', blockId: 'b-school-project' }))
  })

  it('renders an empty query without searching the full index', () => {
    const index = buildSearchIndex(validPackInput)
    render(<SearchOverlay index={index} onClose={vi.fn()} onSelect={vi.fn()} />)

    expect(screen.getByRole('textbox', { name: '搜索词包' })).toHaveAttribute('placeholder', '搜索词汇、英文或中文')
    expect(screen.queryByText('输入词汇、英文或中文')).not.toBeInTheDocument()
    expect(searchPack(index, '')).toEqual([])
  })

  it('uses a compact desktop card until a query is entered', () => {
    const index = buildSearchIndex(validPackInput)
    render(<SearchOverlay index={index} onClose={vi.fn()} onSelect={vi.fn()} />)

    const dialog = screen.getByRole('dialog', { name: '全文搜索' })
    expect(dialog).not.toHaveClass('search-overlay--expanded')

    fireEvent.change(screen.getByRole('textbox', { name: '搜索词包' }), { target: { value: 'take' } })
    expect(dialog).toHaveClass('search-overlay--expanded')

    fireEvent.change(screen.getByRole('textbox', { name: '搜索词包' }), { target: { value: '' } })
    expect(dialog).not.toHaveClass('search-overlay--expanded')
  })

  it('does not render a close-x control', () => {
    const index = buildSearchIndex(validPackInput)
    render(<SearchOverlay index={index} onClose={vi.fn()} onSelect={vi.fn()} />)

    expect(screen.queryByRole('button', { name: '关闭搜索' })).not.toBeInTheDocument()
  })

  it('locks a mobile background at its current position and focuses the input once without scrolling', async () => {
    const originalMatchMedia = window.matchMedia
    const originalScrollY = window.scrollY
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 240 })
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockReturnValue({
        matches: true,
        media: '(max-width: 640px)',
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }),
    })
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    const focus = vi.spyOn(HTMLInputElement.prototype, 'focus')

    try {
      const index = buildSearchIndex(validPackInput)
      const { unmount } = render(<SearchOverlay index={index} onClose={vi.fn()} onSelect={vi.fn()} />)

      expect(document.body.style.position).toBe('fixed')
      expect(document.body.style.top).toBe('-240px')
      await waitFor(() => expect(focus).toHaveBeenCalledTimes(1))
      expect(focus).toHaveBeenCalledWith({ preventScroll: true })

      unmount()
      expect(scrollTo).toHaveBeenCalledWith({ top: 240, left: 0, behavior: 'auto' })
    } finally {
      focus.mockRestore()
      scrollTo.mockRestore()
      Object.defineProperty(window, 'scrollY', { configurable: true, value: originalScrollY })
      Object.defineProperty(window, 'matchMedia', { configurable: true, value: originalMatchMedia })
      document.body.removeAttribute('style')
    }
  })
})
