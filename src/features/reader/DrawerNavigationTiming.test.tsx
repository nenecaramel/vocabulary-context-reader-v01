import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { validPackInput } from '../../test/fixtures'
import { TocDrawer } from './TocDrawer'
import { WordListDrawer } from './WordListDrawer'

describe('drawer navigation timing', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('closes the word-list drawer before requesting the target jump', () => {
    vi.useFakeTimers()
    const onClose = vi.fn()
    const onSelectUnit = vi.fn()

    render(<WordListDrawer pack={validPackInput} onClose={onClose} onSelectUnit={onSelectUnit} />)
    fireEvent.click(screen.getByRole('button', { name: 'take part' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onSelectUnit).not.toHaveBeenCalled()

    act(() => vi.runOnlyPendingTimers())
    expect(onSelectUnit).toHaveBeenCalledWith('u-take-part')
  })

  it('closes the contents drawer before requesting the block jump', () => {
    vi.useFakeTimers()
    const onClose = vi.fn()
    const onSelectBlock = vi.fn()

    render(<TocDrawer pack={validPackInput} onClose={onClose} onSelectBlock={onSelectBlock} />)
    fireEvent.click(screen.getByRole('button', { name: 'A school project' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onSelectBlock).not.toHaveBeenCalled()

    act(() => vi.runOnlyPendingTimers())
    expect(onSelectBlock).toHaveBeenCalledWith('b-school-project')
  })
})
