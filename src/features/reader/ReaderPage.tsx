import { Link, useParams } from 'react-router-dom'

export function ReaderPage() {
  const { packId } = useParams<{ packId: string }>()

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
