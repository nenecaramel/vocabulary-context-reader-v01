import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { parseVocabPack, VocabPackValidationError, type VocabPackValidationIssue } from '../../domain/validation'
import type { VocabPack } from '../../domain/vocabPack'
import { deletePack, duplicatePack, getPack, listPacks, putPack, type PackSummary } from '../../storage/packsRepository'
import { PackRow } from './PackRow'

type ImportConflict = {
  pack: VocabPack
  existing: PackSummary
}

function createPackId() {
  return globalThis.crypto?.randomUUID?.() ?? `pack-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function safeExportName(name: string) {
  const normalized = name.trim().replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '')
  return `${normalized || 'vocab-pack'}.json`
}

function readFileText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(reader.error ?? new Error('Unable to read file'))
    reader.readAsText(file)
  })
}

export function LibraryPage() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [packs, setPacks] = useState<PackSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [validationIssues, setValidationIssues] = useState<VocabPackValidationIssue[]>([])
  const [conflict, setConflict] = useState<ImportConflict | null>(null)

  async function refreshPacks() {
    setIsLoading(true)
    try {
      setPacks(await listPacks())
    } catch {
      setError('词包列表暂时无法读取，请刷新后重试。')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void refreshPacks()
  }, [])

  function clearImportMessages() {
    setError(null)
    setValidationIssues([])
  }

  async function saveImportedPack(pack: VocabPack) {
    await putPack(pack)
    await refreshPacks()
    navigate(`/packs/${pack.id}`)
  }

  async function handleImportChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    clearImportMessages()
    try {
      const parsed = JSON.parse(await readFileText(file))
      const pack = parseVocabPack(parsed)
      const existing = await getPack(pack.id)
      if (existing) {
        setConflict({
          pack,
          existing: {
            id: existing.id,
            name: existing.name,
            unitCount: existing.units.length,
            blockCount: existing.blocks.length,
          },
        })
        return
      }
      await saveImportedPack(pack)
    } catch (caughtError) {
      if (caughtError instanceof VocabPackValidationError) {
        setValidationIssues(caughtError.issues)
        return
      }
      if (caughtError instanceof SyntaxError) {
        setError('无法读取词包 JSON：文件不是合法 JSON。')
        return
      }
      setError('词包导入失败，请检查文件后重试。')
    }
  }

  async function handleConflict(action: 'overwrite' | 'copy') {
    if (!conflict) return
    const imported = structuredClone(conflict.pack)
    if (action === 'copy') {
      imported.id = createPackId()
      imported.name = `${imported.name} copy`
    }
    setConflict(null)
    await saveImportedPack(imported)
  }

  async function handleDelete(pack: PackSummary) {
    if (!window.confirm(`确定删除“${pack.name}”吗？`)) return
    await deletePack(pack.id)
    await refreshPacks()
  }

  async function handleDuplicate(pack: PackSummary) {
    await duplicatePack(pack.id, createPackId(), `${pack.name} copy`)
    await refreshPacks()
  }

  async function handleExport(pack: PackSummary) {
    const fullPack = await getPack(pack.id)
    if (!fullPack) return
    const blob = new Blob([JSON.stringify(fullPack, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = safeExportName(fullPack.name)
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="app-shell">
      <header className="page-toolbar">
        <p className="product-name">Context</p>
        <button type="button" onClick={() => fileInputRef.current?.click()}>
          导入词包
        </button>
        <input
          ref={fileInputRef}
          aria-label="选择词包 JSON"
          accept=".json,application/json"
          className="visually-hidden"
          type="file"
          onChange={handleImportChange}
        />
      </header>

      {error && <div role="alert" className="error-message">{error}</div>}
      {validationIssues.length > 0 && (
        <div role="alert" className="error-message">
          <p>词包格式不合法：</p>
          <ul>
            {validationIssues.map((validationIssue) => (
              <li key={`${validationIssue.path}-${validationIssue.message}`}>
                <code>{validationIssue.path || 'root'}</code>：{validationIssue.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {isLoading ? (
        <section className="empty-state" aria-busy="true">
          <p>正在读取词包…</p>
        </section>
      ) : packs.length === 0 ? (
        <section className="empty-state empty-state--library-empty" aria-labelledby="library-title">
          <h1 id="library-title">还没有词包</h1>
          <p>导入一个词包，开始在自然语境中阅读。</p>
        </section>
      ) : (
        <section className="library-section" aria-labelledby="library-title">
          <h1 id="library-title">词包</h1>
          <ul className="pack-list">
            {packs.map((pack) => (
              <PackRow
                key={pack.id}
                pack={pack}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
                onExport={handleExport}
              />
            ))}
          </ul>
        </section>
      )}

      {conflict && (
        <div className="dialog-backdrop">
          <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="conflict-title">
            <h2 id="conflict-title">词包已存在</h2>
            <p>“{conflict.existing.name}”已经在本机。请选择如何导入。</p>
            <div className="confirm-dialog__actions">
              <button type="button" onClick={() => void handleConflict('overwrite')}>覆盖</button>
              <button type="button" onClick={() => void handleConflict('copy')}>作为副本导入</button>
              <button type="button" onClick={() => setConflict(null)}>取消</button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
