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
})
