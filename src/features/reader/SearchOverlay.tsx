import { useState } from 'react'
import type { SearchEntry, SearchResult } from '../../domain/search'
import { searchPack } from '../../domain/search'
import { useOverlayDismiss } from '../../shared/useOverlayDismiss'

type SearchOverlayProps = {
  index: SearchEntry[]
  onClose: () => void
  onSelect: (result: SearchResult) => void
}

const typeLabels = {
  unit: '词汇',
  en: '英文',
  zh: '中文',
} as const

export function SearchOverlay({ index, onClose, onSelect }: SearchOverlayProps) {
  const overlayRef = useOverlayDismiss<HTMLElement>(onClose)
  const [query, setQuery] = useState('')
  const hasQuery = query.trim() !== ''
  const results = searchPack(index, query)

  return (
    <div className="search-backdrop">
      <section
        ref={overlayRef}
        className={`search-overlay sheet-surface${hasQuery ? ' search-overlay--expanded' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="全文搜索"
      >
        <div className="search-overlay__header">
          <h2>搜索</h2>
        </div>
        <label className="search-overlay__input">
          <span className="visually-hidden">搜索词包</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="搜索词包" placeholder="搜索词汇、英文或中文" />
        </label>
        {hasQuery && (
          <div className="search-overlay__results">
            {results.length === 0 ? (
              <p className="search-overlay__hint">没有匹配结果</p>
            ) : (
              <ul className="search-results">
                {results.map((result) => (
                  <li key={result.id}>
                    <button type="button" onClick={() => onSelect(result)}>
                      <span className="search-result__type">{typeLabels[result.type]}</span>
                      <span className="search-result__snippet">{result.snippet}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
