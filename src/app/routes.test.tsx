import 'fake-indexeddb/auto'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from './routes'

describe('application routes', () => {
  it('shows a recoverable error for an unknown vocab pack id', async () => {
    render(
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        initialEntries={['/packs/missing-pack']}
      >
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: '词包不存在' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '返回词包首页' })).toHaveAttribute('href', '/')
  })
})
