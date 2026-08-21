import 'fake-indexeddb/auto'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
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

function createTwoBlockPack() {
  return {
    ...validPackInput,
    blocks: [
      validPackInput.blocks[0],
      {
        id: 'b-second-example',
        type: 'example' as const,
        title: 'A second example',
        english: [
          { type: 'text' as const, text: 'She ' },
          { type: 'target' as const, text: 'ran', unitId: 'u-run', occurrenceId: 'o-en-3' },
          { type: 'text' as const, text: ' home.' },
        ],
        translation: [
          { type: 'text' as const, text: '她' },
          { type: 'target' as const, text: '跑', unitId: 'u-run', occurrenceId: 'o-zh-3' },
          { type: 'text' as const, text: '回家。' },
        ],
      },
    ],
  }
}

function createRepeatedTargetPack() {
  const pack = createTwoBlockPack()
  return {
    ...pack,
    blocks: [
      pack.blocks[0],
      {
        ...pack.blocks[1],
        english: [
          { type: 'text' as const, text: 'They ' },
          { type: 'target' as const, text: 'participated', unitId: 'u-take-part', occurrenceId: 'o-en-3' },
          { type: 'text' as const, text: ' in the event.' },
        ],
      },
    ],
  }
}

describe('ReaderPage', () => {
  beforeEach(async () => {
    await resetDatabaseForTests()
  })

  it('loads a pack and renders the continuous stream in block order', async () => {
    const pack = createTwoBlockPack()
    await putPack(pack)

    renderReader()

    expect(await screen.findByRole('heading', { name: pack.name })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '搜索' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '词表' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '目录' })).toBeInTheDocument()

    const blocks = screen.getAllByRole('article')
    expect(blocks).toHaveLength(2)
    expect(blocks[0]).toHaveTextContent('A school project')
    expect(blocks[1]).toHaveTextContent('A second example')
  })

  it('keeps translations collapsed by default and toggles one block independently', async () => {
    await putPack(validPackInput)
    renderReader()

    await screen.findByRole('heading', { name: validPackInput.name })
    expect(screen.queryByTestId('translation-b-school-project')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '展开翻译：A school project' }))

    expect(screen.getByTestId('translation-b-school-project')).toHaveTextContent('米娅参加了比赛，然后跑回了家。')
    expect(screen.getByRole('button', { name: '折叠翻译：A school project' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('expands and collapses every translation from the more menu', async () => {
    const pack = createTwoBlockPack()
    await putPack(pack)
    renderReader()

    await screen.findByRole('heading', { name: pack.name })
    fireEvent.click(screen.getByRole('button', { name: '更多' }))
    fireEvent.click(screen.getByRole('menuitem', { name: '全部展开翻译' }))

    expect(screen.getByTestId('translation-b-school-project')).toBeInTheDocument()
    expect(screen.getByTestId('translation-b-second-example')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '更多' }))
    fireEvent.click(screen.getByRole('menuitem', { name: '全部折叠翻译' }))

    expect(screen.queryByTestId('translation-b-school-project')).not.toBeInTheDocument()
    expect(screen.queryByTestId('translation-b-second-example')).not.toBeInTheDocument()
  })

  it('opens the definition for a structured target and switches between repeated occurrences', async () => {
    const pack = createRepeatedTargetPack()
    await putPack(pack)
    renderReader()

    await screen.findByRole('heading', { name: pack.name })
    const firstTarget = screen.getByRole('button', { name: 'took part' })
    fireEvent.click(firstTarget)

    expect(screen.getByRole('dialog')).toHaveTextContent('take part')
    expect(screen.getByRole('dialog')).toHaveTextContent('参加')
    expect(screen.getByRole('dialog')).toHaveTextContent('当前语境中文义')

    const repeatedTarget = screen.getByRole('button', { name: 'participated' })
    fireEvent.click(repeatedTarget)

    expect(screen.getAllByRole('dialog')).toHaveLength(1)
    expect(repeatedTarget).toHaveAttribute('aria-expanded', 'true')
  })

  it('closes the definition with Escape and restores focus to the trigger', async () => {
    await putPack(validPackInput)
    renderReader()

    await screen.findByRole('heading', { name: validPackInput.name })
    const target = screen.getByRole('button', { name: 'took part' })
    fireEvent.click(target)
    fireEvent.keyDown(document, { key: 'Escape' })

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(document.activeElement).toBe(target)
  })

  it('opens the word list drawer and closes it after choosing a unit', async () => {
    const pack = createTwoBlockPack()
    await putPack(pack)
    renderReader()

    await screen.findByRole('heading', { name: pack.name })
    fireEvent.click(screen.getByRole('button', { name: '词表' }))

    expect(screen.getByRole('dialog', { name: '词表' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'take part' }))

    expect(screen.queryByRole('dialog', { name: '词表' })).not.toBeInTheDocument()
  })

  it('opens the contents drawer with a fallback label for untitled blocks', async () => {
    const pack = createTwoBlockPack()
    pack.blocks[1] = { ...pack.blocks[1], title: undefined }
    await putPack(pack)
    renderReader()

    await screen.findByRole('heading', { name: pack.name })
    fireEvent.click(screen.getByRole('button', { name: '目录' }))

    expect(screen.getByRole('dialog', { name: '目录' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Example 2' })).toBeInTheDocument()
  })

  it('opens and closes full-text search with the slash shortcut', async () => {
    await putPack(validPackInput)
    renderReader()

    await screen.findByRole('heading', { name: validPackInput.name })
    fireEvent.keyDown(document, { key: '/' })
    expect(screen.getByRole('dialog', { name: '全文搜索' })).toBeInTheDocument()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog', { name: '全文搜索' })).not.toBeInTheDocument()
  })
})
