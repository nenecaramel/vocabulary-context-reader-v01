import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { VocabPack } from '../../domain/vocabPack'
import { createInitialProgress, markBlockViewed, type ReadingProgress } from '../../domain/progress'
import { buildSearchIndex, type SearchResult } from '../../domain/search'
import { getPack } from '../../storage/packsRepository'
import { getProgress, putProgress, resetProgress as clearSavedProgress } from '../../storage/progressRepository'
import { speakEnglish } from '../speech/speech'
import { ReadingStream } from './ReadingStream'
import { ReaderToolbar } from './ReaderToolbar'
import type { TargetToken } from './TargetOccurrence'
import { findFirstEnglishOccurrence } from './navigation'
import { TocDrawer } from './TocDrawer'
import { WordListDrawer } from './WordListDrawer'
import { SearchOverlay } from './SearchOverlay'

type OpenDrawer = 'wordList' | 'toc' | null

export function ReaderPage() {
  const { packId } = useParams<{ packId: string }>()
  const [pack, setPack] = useState<VocabPack | null>(null)
  const [progress, setProgress] = useState<ReadingProgress | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isMoreOpen, setIsMoreOpen] = useState(false)
  const [expandedTranslationIds, setExpandedTranslationIds] = useState<Set<string>>(new Set())
  const [activeTarget, setActiveTarget] = useState<{ occurrenceId: string; unitId: string } | null>(null)
  const [highlightedOccurrenceId, setHighlightedOccurrenceId] = useState<string | null>(null)
  const [openDrawer, setOpenDrawer] = useState<OpenDrawer>(null)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const targetTriggerRef = useRef<HTMLButtonElement | null>(null)
  const progressRef = useRef<ReadingProgress | null>(null)
  const restoredPackIdRef = useRef<string | null>(null)
  const unitById = useMemo(() => new Map((pack?.units ?? []).map((unit) => [unit.id, unit])), [pack])
  const searchIndex = useMemo(() => pack ? buildSearchIndex(pack) : [], [pack])

  useEffect(() => {
    let isCurrent = true

    async function loadPack() {
      setIsLoading(true)
      const loadedPack = packId ? await getPack(packId) : null
      const loadedProgress = loadedPack && packId ? await getProgress(packId) : null
      if (!isCurrent) return
      setPack(loadedPack)
      setProgress(loadedPack ? loadedProgress ?? createInitialProgress(loadedPack.id) : null)
      restoredPackIdRef.current = loadedProgress?.lastBlockId ? null : loadedPack?.id ?? null
      setIsLoading(false)
    }

    void loadPack()
    return () => {
      isCurrent = false
    }
  }, [packId])

  useEffect(() => {
    progressRef.current = progress
  }, [progress])

  useEffect(() => {
    if (!pack || !progress) return
    const timer = window.setTimeout(() => void putProgress(progress), 320)
    return () => window.clearTimeout(timer)
  }, [pack, progress])

  useEffect(() => {
    if (!pack || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.35) continue
        const blockId = (entry.target as HTMLElement).dataset.blockId
        const block = pack.blocks.find((candidate) => candidate.id === blockId)
        if (!block) continue
        setProgress((current) => markBlockViewed(current ?? createInitialProgress(pack.id), block))
      }
    }, { threshold: [0.35] })

    document.querySelectorAll<HTMLElement>('[data-block-id]').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [pack])

  useEffect(() => {
    if (!pack || !progress?.lastBlockId || restoredPackIdRef.current === pack.id) return
    const timer = window.setTimeout(() => {
      const block = document.getElementById(`block-${progress.lastBlockId}`)
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
      block?.scrollIntoView?.({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
      restoredPackIdRef.current = pack.id
    }, 0)
    return () => window.clearTimeout(timer)
  }, [pack, progress])

  useEffect(() => {
    function saveBeforeUnload() {
      if (progressRef.current) void putProgress(progressRef.current)
    }
    window.addEventListener('beforeunload', saveBeforeUnload)
    return () => window.removeEventListener('beforeunload', saveBeforeUnload)
  }, [])

  useEffect(() => {
    if (!activeTarget) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      const trigger = targetTriggerRef.current
      setActiveTarget(null)
      window.setTimeout(() => trigger?.focus(), 0)
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as HTMLElement | null
      if (target?.closest('[data-target-occurrence], [data-definition-overlay]')) return
      const trigger = targetTriggerRef.current
      setActiveTarget(null)
      window.setTimeout(() => trigger?.focus(), 0)
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [activeTarget])

  useEffect(() => {
    function handleSearchShortcut(event: KeyboardEvent) {
      const activeElement = document.activeElement as HTMLElement | null
      const isEditing = activeElement?.matches('input, textarea, select, [contenteditable="true"]') ?? false
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey && !isEditing) {
        event.preventDefault()
        setIsSearchOpen(true)
      } else if (event.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false)
      }
    }

    document.addEventListener('keydown', handleSearchShortcut)
    return () => document.removeEventListener('keydown', handleSearchShortcut)
  }, [isSearchOpen])

  if (isLoading) {
    return <main className="reader-state" aria-busy="true"><p>正在打开词包…</p></main>
  }

  if (!pack) {
    return (
      <main className="app-shell">
      <section className="empty-state" aria-labelledby="missing-pack-title">
        <p className="eyebrow">词包 {packId}</p>
        <h1 id="missing-pack-title">词包不存在</h1>
        <p>这个词包还没有加载，或已经被移除。你可以返回首页重新选择。</p>
        <Link className="text-link" to="/">
          返回词包首页
        </Link>
      </section>
      </main>
    )
  }

  const currentPack = pack

  function toggleTranslation(blockId: string) {
    setExpandedTranslationIds((current) => {
      const next = new Set(current)
      if (next.has(blockId)) next.delete(blockId)
      else next.add(blockId)
      return next
    })
  }

  function expandAllTranslations() {
    setExpandedTranslationIds(new Set(currentPack.blocks.map((block) => block.id)))
    setIsMoreOpen(false)
  }

  function collapseAllTranslations() {
    setExpandedTranslationIds(new Set())
    setIsMoreOpen(false)
  }

  function resetReadingProgress() {
    if (!window.confirm('确定重置阅读进度吗？')) return
    const initial = createInitialProgress(currentPack.id)
    setProgress(initial)
    setIsMoreOpen(false)
    void clearSavedProgress(currentPack.id)
    window.scrollTo?.({ top: 0, behavior: 'auto' })
  }

  function handleTargetActivate(token: TargetToken, element: HTMLButtonElement) {
    speakEnglish(token.text, 'en-GB')
    if (activeTarget?.occurrenceId === token.occurrenceId) {
      targetTriggerRef.current = element
      setActiveTarget(null)
      window.setTimeout(() => element.focus(), 0)
      return
    }
    targetTriggerRef.current = element
    setActiveTarget({ occurrenceId: token.occurrenceId, unitId: token.unitId })
  }

  function closeDefinition() {
    const trigger = targetTriggerRef.current
    setActiveTarget(null)
    window.setTimeout(() => trigger?.focus(), 0)
  }

  function scrollToElement(element: HTMLElement | null) {
    if (!element) return
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    element.scrollIntoView?.({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' })
  }

  function focusOccurrence(occurrenceId: string, blockId: string) {
    const occurrence = Array.from(document.querySelectorAll<HTMLElement>('[data-target-occurrence]'))
      .find((element) => element.dataset.occurrenceId === occurrenceId)
    scrollToElement(document.getElementById(`block-${blockId}`))
    scrollToElement(occurrence ?? null)
    setHighlightedOccurrenceId(occurrenceId)
    window.setTimeout(() => setHighlightedOccurrenceId((current) => current === occurrenceId ? null : current), 2000)
  }

  function selectUnit(unitId: string) {
    const location = findFirstEnglishOccurrence(currentPack, unitId)
    setOpenDrawer(null)
    if (location) focusOccurrence(location.occurrenceId, location.blockId)
  }

  function selectBlock(blockId: string) {
    setOpenDrawer(null)
    scrollToElement(document.getElementById(`block-${blockId}`))
  }

  function selectSearchResult(result: SearchResult) {
    setIsSearchOpen(false)
    if (!result.blockId) return
    if (result.occurrenceId) focusOccurrence(result.occurrenceId, result.blockId)
    else scrollToElement(document.getElementById(`block-${result.blockId}`))
  }

  return (
    <main className="reader-shell">
      <ReaderToolbar
        pack={currentPack}
        viewedBlockCount={progress?.viewedBlockIds.length ?? 0}
        encounteredUnitCount={progress?.encounteredUnitIds.length ?? 0}
        isMoreOpen={isMoreOpen}
        onToggleMore={() => setIsMoreOpen((current) => !current)}
        onExpandAll={expandAllTranslations}
        onCollapseAll={collapseAllTranslations}
        onOpenWordList={() => setOpenDrawer('wordList')}
        onOpenToc={() => setOpenDrawer('toc')}
        onOpenSearch={() => { setOpenDrawer(null); setIsSearchOpen(true) }}
        onResetProgress={resetReadingProgress}
        onCloseMore={() => setIsMoreOpen(false)}
      />
      <ReadingStream
        pack={currentPack}
        expandedTranslationIds={expandedTranslationIds}
        onToggleTranslation={toggleTranslation}
        unitById={unitById}
        activeOccurrenceId={activeTarget?.occurrenceId ?? null}
        highlightedOccurrenceId={highlightedOccurrenceId}
        onTargetActivate={handleTargetActivate}
        onCloseDefinition={closeDefinition}
      />
      {openDrawer === 'wordList' && <WordListDrawer pack={currentPack} onClose={() => setOpenDrawer(null)} onSelectUnit={selectUnit} />}
      {openDrawer === 'toc' && <TocDrawer pack={currentPack} onClose={() => setOpenDrawer(null)} onSelectBlock={selectBlock} />}
      {isSearchOpen && <SearchOverlay index={searchIndex} onClose={() => setIsSearchOpen(false)} onSelect={selectSearchResult} />}
    </main>
  )
}
