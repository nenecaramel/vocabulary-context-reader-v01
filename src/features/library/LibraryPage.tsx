import { Link } from 'react-router-dom'

export function LibraryPage() {
  return (
    <main className="app-shell">
      <header className="page-toolbar">
        <p className="product-name">Context</p>
        <button type="button">导入词包</button>
      </header>
      <section className="empty-state" aria-labelledby="library-title">
        <h1 id="library-title">词包首页</h1>
        <p>导入一个词包，开始在自然语境中阅读。</p>
        <Link className="text-link" to="/packs/demo">
          查看阅读页空壳
        </Link>
      </section>
    </main>
  )
}
