import React, { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'soft_notes_db_v1';

const DEFAULT_NOTES = [
  {
    id: 1,
    title: '每天進步 1%，一年後會強大 37 倍的底層邏輯',
    category: '書摘',
    source: '《原子習慣》詹姆斯・克利爾',
    date: '2026/12/18',
    quote: '你不會上升到目標的高度，你會跌落到系統的層次。',
    content:
      '人們常常把注意力放在「設立宏大的目標」，卻忽略了真正決定結果的是每天執行的微小系統。\n\n1. 讓提示顯而易見\n2. 讓習慣有吸引力\n3. 讓行動輕而易舉\n4. 讓獎賞令人滿足',
    tags: ['習慣養成', '自我成長', '系統思考']
  },
  {
    id: 2,
    title: '為什麼溫潤的低飽和色彩更容易讓人專注閱讀？',
    category: '網路文章',
    source: 'UI/UX 色彩心理學專欄',
    date: '2026/12/15',
    quote: '好的介面不是為了讓人驚呼漂亮，而是讓人忘記介面的存在，專注於內容本身。',
    content:
      '純白底搭配純黑字在長時間閱讀下容易產生眩光疲勞。改用燕麥色系（#FAF6F0）與深炭灰文字（#3E3A36），配合大圓角卡片，能營造接近紙本書的溫潤節奏。',
    tags: ['介面設計', '閱讀體驗', '配色靈感']
  },
  {
    id: 3,
    title: '把碎片資訊轉化為個人知識庫的三個步驟',
    category: '靈感隨筆',
    source: '日常閱讀整理',
    date: '2026/12/10',
    quote: '收藏不等於學會，用自己的話重新寫一遍才是真正的擁有。',
    content: '• 精選：只收錄能解決問題或觸動思考的段落。\n• 改寫：補上自己的白話心得。\n• 標籤：保留 2～3 個核心關鍵字。',
    tags: ['知識管理', '筆記方法']
  }
];

const CATEGORIES = ['all', '書摘', '網路文章', '靈感隨筆'];

function getBadgeClass(category) {
  if (category === '書摘') return 'badge-book';
  if (category === '網路文章') return 'badge-web';
  return 'badge-idea';
}

export default function App() {
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_NOTES;
    } catch {
      return DEFAULT_NOTES;
    }
  });

  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category: '書摘',
    source: '',
    quote: '',
    content: ''
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((note) => {
      const matchCat = filter === 'all' || note.category === filter;
      const matchQuery =
        !q ||
        note.title.toLowerCase().includes(q) ||
        note.content.toLowerCase().includes(q) ||
        (note.source && note.source.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [notes, filter, search]);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === activeNoteId) || null,
    [notes, activeNoteId]
  );

  function handleSaveNote(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return;

    const now = new Date();
    const dateStr = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;

    const created = {
      id: Date.now(),
      title: form.title.trim(),
      category: form.category,
      source: form.source.trim() || '手動筆記',
      quote: form.quote.trim(),
      content: form.content.trim(),
      date: dateStr,
      tags: [form.category, '新收藏']
    };

    setNotes((prev) => [created, ...prev]);
    setForm({ title: '', category: '書摘', source: '', quote: '', content: '' });
    setIsModalOpen(false);
    setActiveNoteId(null);
  }

  return (
    <>
      <header>
        <div className="nav-container">
          <div className="brand" onClick={() => setActiveNoteId(null)}>
            <div className="brand-icon">📖</div>
            <div className="brand-text">
              <h1>拾光筆記</h1>
              <span>書摘與網頁靈感收藏庫</span>
            </div>
          </div>
          <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
            ＋ 新增筆記
          </button>
        </div>
      </header>

      <main>
        {activeNote ? (
          <section className="article-view">
            <button className="btn-ghost" onClick={() => setActiveNoteId(null)}>
              ← 返回首頁列表
            </button>
            <article className="article-card">
              <div className="article-meta">
                <span className={`card-badge ${getBadgeClass(activeNote.category)}`} style={{ margin: 0 }}>
                  {activeNote.category}
                </span>
                <span>📅 {activeNote.date}</span>
              </div>
              <h2 className="article-title">{activeNote.title}</h2>
              <div className="source-box">
                🔗 資訊來源：<strong>{activeNote.source || '個人紀錄'}</strong>
              </div>
              {activeNote.quote && (
                <div className="highlight-quote">「{activeNote.quote}」</div>
              )}
              <div className="article-body">
                <p>{activeNote.content}</p>
              </div>
              <div className="article-tags">
                {(activeNote.tags || ['精選筆記']).map((tag) => (
                  <span className="tag-chip" key={tag}>
                    # {tag}
                  </span>
                ))}
              </div>
            </article>
          </section>
        ) : (
          <section>
            <div className="hero-section">
              <div className="hero-content">
                <h2>把值得記住的句子，好好收著。</h2>
                <p>整理書本裡的劃線重點、網路讀到的深度好文，用最舒服的節奏隨時回看。</p>
              </div>
              <div className="search-box">
                <span>🔍</span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜尋標題、來源或內容關鍵字..."
                />
              </div>
            </div>

            <div className="filter-bar">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`filter-pill ${filter === cat ? 'active' : ''}`}
                  onClick={() => setFilter(cat)}
                >
                  {cat === 'all' ? '全部收藏' : cat}
                </button>
              ))}
            </div>

            <div className="notes-grid">
              {filteredNotes.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', gridColumn: '1 / -1', textAlign: 'center', padding: '40px 0' }}>
                  找不到符合的筆記，試著換個關鍵字或新增一則吧 🌿
                </p>
              ) : (
                filteredNotes.map((note) => (
                  <div
                    className="note-card"
                    key={note.id}
                    onClick={() => setActiveNoteId(note.id)}
                  >
                    <div>
                      <span className={`card-badge ${getBadgeClass(note.category)}`}>
                        {note.category}
                      </span>
                      <h3>{note.title}</h3>
                      <p className="note-excerpt">{note.content}</p>
                    </div>
                    <div className="card-footer">
                      <span>{note.source || '未註明出處'}</span>
                      <span>{note.date}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </main>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: '20px' }}>記錄一則新筆記</h3>
            <form onSubmit={handleSaveNote}>
              <div className="form-group">
                <label>筆記標題</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="例如：原子習慣的核心迴路"
                />
              </div>
              <div className="form-group">
                <label>分類</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="書摘">📚 書摘重點</option>
                  <option value="網路文章">🌐 網路文章</option>
                  <option value="靈感隨筆">💡 靈感隨筆</option>
                </select>
              </div>
              <div className="form-group">
                <label>出處 / 網址</label>
                <input
                  type="text"
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                  placeholder="書名、作者或文章網址"
                />
              </div>
              <div className="form-group">
                <label>重點金句（選填）</label>
                <input
                  type="text"
                  value={form.quote}
                  onChange={(e) => setForm({ ...form, quote: e.target.value })}
                  placeholder="最打動你的一句話..."
                />
              </div>
              <div className="form-group">
                <label>內文與心得</label>
                <textarea
                  required
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="整理你的重點筆記與想法..."
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-ghost" onClick={() => setIsModalOpen(false)}>
                  取消
                </button>
                <button type="submit" className="btn-primary">
                  儲存筆記
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}