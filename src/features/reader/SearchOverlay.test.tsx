import { fireEvent, render, screen } from '@testing-library/react'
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
})
