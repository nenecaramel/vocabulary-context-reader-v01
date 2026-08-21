import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { VocabPack } from '../../domain/vocabPack'
import type { ReadingProgress } from '../../domain/progress'
import { getPack } from '../../storage/packsRepository'
import { getProgress } from '../../storage/progressRepository'
import { ReadingStream } from './ReadingStream'
import { ReaderToolbar } from './ReaderToolbar'

export function ReaderPage() {
  const { packId } = useParams<{ packId: string }>()
  const [pack, setPack] = useState<VocabPack | null>(null)
  const [progress, setProgress] = useState<ReadingProgress | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isMoreOpen, setIsMoreOpen] = useState(false)
  const [expandedTranslationIds, setExpandedTranslationIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    let isCurrent = true

    async function loadPack() {
      setIsLoading(true)
      const loadedPack = packId ? await getPack(packId) : null
      const loadedProgress = loadedPack && packId ? await getProgress(packId) : null
      if (!isCurrent) return
      setPack(loadedPack)
      setProgress(loadedProgress)
      setIsLoading(false)
    }

    void loadPack()
    return () => {
      isCurrent = false
    }
  }, [packId])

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
      />
      <ReadingStream
        pack={currentPack}
        expandedTranslationIds={expandedTranslationIds}
        onToggleTranslation={toggleTranslation}
      />
    </main>
  )
}
