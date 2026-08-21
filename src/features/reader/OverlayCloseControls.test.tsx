import 'fake-indexeddb/auto'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { ReaderPage } from './ReaderPage'
import { resetDatabaseForTests } from '../../storage/db'
import { putPack } from '../../storage/packsRepository'
import { validPackInput } from '../../test/fixtures'

function renderReader() {
  return render(
    <MemoryRouter initialEntries={[`/packs/${validPackInput.id}`]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/packs/:packId" element={<ReaderPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('overlay close controls', () => {
  beforeEach(async () => {
    await resetDatabaseForTests()
    await putPack(validPackInput)
  })

  it('does not show a close-x in definitions', async () => {
    renderReader()
    await screen.findByRole('heading', { name: validPackInput.name })
    fireEvent.click(screen.getByRole('button', { name: 'took part' }))
    expect(screen.queryByRole('button', { name: '关闭释义' })).not.toBeInTheDocument()
  })

  it('does not show a close-x in the word list', async () => {
    renderReader()
    await screen.findByRole('heading', { name: validPackInput.name })
    fireEvent.click(screen.getByRole('button', { name: '词表' }))
    expect(screen.queryByRole('button', { name: '关闭词表' })).not.toBeInTheDocument()
  })

  it('does not show a close-x in contents', async () => {
    renderReader()
    await screen.findByRole('heading', { name: validPackInput.name })
    fireEvent.click(screen.getByRole('button', { name: '目录' }))
    expect(screen.queryByRole('button', { name: '关闭目录' })).not.toBeInTheDocument()
  })

  it('does not show a close-x in search', async () => {
    renderReader()
    await screen.findByRole('heading', { name: validPackInput.name })
    fireEvent.click(screen.getByRole('button', { name: '搜索' }))
    expect(screen.queryByRole('button', { name: '关闭搜索' })).not.toBeInTheDocument()
  })
})
