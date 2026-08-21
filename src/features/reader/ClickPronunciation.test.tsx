import 'fake-indexeddb/auto'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ReaderPage } from './ReaderPage'
import { resetDatabaseForTests } from '../../storage/db'
import { putPack } from '../../storage/packsRepository'
import { validPackInput } from '../../test/fixtures'

class TestUtterance {
  lang = ''
  voice: SpeechSynthesisVoice | null = null

  constructor(public readonly text: string) {}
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

describe('target click pronunciation', () => {
  const cancel = vi.fn()
  const speak = vi.fn()

  beforeEach(async () => {
    await resetDatabaseForTests()
    cancel.mockReset()
    speak.mockReset()

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        cancel,
        speak,
        getVoices: () => [],
      },
    })
    vi.stubGlobal('SpeechSynthesisUtterance', TestUtterance)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('plays the clicked surface form in UK English and still opens its definition', async () => {
    await putPack(validPackInput)
    renderReader()

    await screen.findByRole('heading', { name: validPackInput.name })
    fireEvent.click(screen.getByRole('button', { name: 'took part' }))

    expect(cancel).toHaveBeenCalledTimes(1)
    expect(speak).toHaveBeenCalledTimes(1)
    const utterance = speak.mock.calls[0][0] as TestUtterance
    expect(utterance.text).toBe('took part')
    expect(utterance.lang).toBe('en-GB')
    expect(screen.getByRole('dialog')).toHaveTextContent('take part')
  })
})
