import 'fake-indexeddb/auto'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LibraryPage } from './LibraryPage'
import { resetDatabaseForTests } from '../../storage/db'
import { putPack } from '../../storage/packsRepository'
import { validPackInput } from '../../test/fixtures'

function renderLibrary() {
  return render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <LibraryPage />
    </MemoryRouter>,
  )
}

describe('LibraryPage', () => {
  beforeEach(async () => {
    await resetDatabaseForTests()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows a quiet empty state with a JSON import entry point', async () => {
    renderLibrary()

    expect(await screen.findByRole('heading', { name: '还没有词包' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '导入词包' })).toBeInTheDocument()
    expect(screen.getByLabelText('选择词包 JSON')).toHaveAttribute('accept', '.json,application/json')
  })

  it('shows field-level validation issues for an invalid imported JSON pack', async () => {
    renderLibrary()
    const invalidPack = { ...validPackInput, schemaVersion: 2 }
    const file = new File([JSON.stringify(invalidPack)], 'invalid.json', { type: 'application/json' })

    fireEvent.change(screen.getByLabelText('选择词包 JSON'), { target: { files: [file] } })

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('schemaVersion')
    expect(alert).toHaveTextContent('Unsupported schemaVersion: 2')
  })

  it('requires confirmation before deleting a pack', async () => {
    await putPack(validPackInput)
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderLibrary()

    expect(await screen.findByRole('link', { name: new RegExp(validPackInput.name) })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '更多操作' }))
    fireEvent.click(screen.getByRole('menuitem', { name: '删除' }))

    await waitFor(() => expect(screen.queryByRole('link', { name: new RegExp(validPackInput.name) })).not.toBeInTheDocument())
    expect(window.confirm).toHaveBeenCalledWith(`确定删除“${validPackInput.name}”吗？`)
  })

  it('duplicates a pack with a copy name from the row menu', async () => {
    await putPack(validPackInput)
    renderLibrary()

    expect(await screen.findByRole('link', { name: new RegExp(validPackInput.name) })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '更多操作' }))
    fireEvent.click(screen.getByRole('menuitem', { name: '复制' }))

    expect(await screen.findByRole('link', { name: new RegExp(`${validPackInput.name} copy`) })).toBeInTheDocument()
  })

  it('closes the pack menu when pointerdown happens outside it', async () => {
    await putPack(validPackInput)
    renderLibrary()

    expect(await screen.findByRole('link', { name: new RegExp(validPackInput.name) })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '更多操作' }))
    expect(screen.getByRole('menu')).toBeInTheDocument()

    fireEvent.pointerDown(document.body)

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})
