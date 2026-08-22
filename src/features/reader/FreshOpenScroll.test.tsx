import 'fake-indexeddb/auto'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ReaderPage } from './ReaderPage'
import { resetDatabaseForTests } from '../../storage/db'
import { putPack } from '../../storage/packsRepository'
import { putProgress } from '../../storage/progressRepository'
import { validPackInput } from '../../test/fixtures'

class ImmediateIntersectionObserver implements IntersectionObserver {
  readonly root = null
  readonly rootMargin = '0px'
  readonly thresholds = [0.35]

  constructor(private readonly callback: IntersectionObserverCallback) {}

  disconnect() {}

  observe(target: Element) {
    this.callback([
      {
        isIntersecting: true,
        intersectionRatio: 1,
        target,
      } as IntersectionObserverEntry,
    ], this)
  }

  takeRecords() {
    return []
  }

  unobserve() {}
}

function renderReader() {
  return render(
    <MemoryRouter initialEntries={[`/packs/${validPackInput.id}`]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/packs/:packId" element={<ReaderPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ReaderPage first-open scroll restoration', () => {
  const scrollIntoView = vi.fn()

  beforeEach(async () => {
    await resetDatabaseForTests()
    scrollIntoView.mockReset()
    vi.stubGlobal('IntersectionObserver', ImmediateIntersectionObserver)
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('does not auto-scroll when a fresh pack gains progress during its first render', async () => {
    await putPack(validPackInput)

    renderReader()

    await screen.findByRole('heading', { name: validPackInput.name })
    await waitFor(() => expect(screen.getByText('1 / 1 contexts · 2 / 2 units')).toBeInTheDocument())
    await new Promise((resolve) => window.setTimeout(resolve, 20))

    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('still restores a position that was already saved before the reader opened', async () => {
    await putPack(validPackInput)
    await putProgress({
      packId: validPackInput.id,
      viewedBlockIds: ['b-school-project'],
      encounteredUnitIds: ['u-take-part'],
      lastBlockId: 'b-school-project',
      scrollTop: 180,
      updatedAt: '2026-08-22T00:00:00.000Z',
    })

    renderReader()

    await screen.findByRole('heading', { name: validPackInput.name })
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled())
  })
})
