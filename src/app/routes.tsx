import { Route, Routes } from 'react-router-dom'
import { LibraryPage } from '../features/library/LibraryPage'
import { ReaderPage } from '../features/reader/ReaderPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LibraryPage />} />
      <Route path="/packs/:packId" element={<ReaderPage />} />
      <Route path="*" element={<LibraryPage />} />
    </Routes>
  )
}
