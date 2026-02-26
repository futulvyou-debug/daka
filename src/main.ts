import './style.css'

type ChantRecord = {
  id: string
  date: string // YYYY-MM-DD
  scripture: string
  count: number
  note: string
  createdAt: number
}

const STORAGE_KEY = 'nianjing-daka-records-v1'

function loadRecords(): ChantRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as ChantRecord[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveRecords(records: ChantRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
}

function formatDateDisplay(date: string): string {
  const [y, m, d] = date.split('-')
  return `${y}年${m}月${d}日`
}

function getToday(): string {
  return new Date().toISOString().slice(0, 10)
}

function calcStats(records: ChantRecord[]) {
  const byDate = new Map<string, ChantRecord[]>()
  for (const r of records) {
    if (!byDate.has(r.date)) byDate.set(r.date, [])
    byDate.get(r.date)!.push(r)
  }

  let totalCount = 0
  for (const r of records) totalCount += r.count

  const days = Array.from(byDate.keys()).sort()
  const totalDays = days.length

  // 计算连续打卡（从今天往回）
  let streak = 0
  if (days.length > 0) {
    const today = getToday()
    const daySet = new Set(days)
    let cursor = today
    // 如果今天没打卡，从最近的一天开始算连击
    if (!daySet.has(today)) {
      const latest = days[days.length - 1]
      cursor = latest
    }
    while (daySet.has(cursor)) {
      streak++
      const d = new Date(cursor)
      d.setDate(d.getDate() - 1)
      cursor = d.toISOString().slice(0, 10)
    }
  }

  return { totalCount, totalDays, streak }
}

function render(records: ChantRecord[]) {
  const app = document.querySelector<HTMLDivElement>('#app')
  if (!app) return

  const { totalCount, totalDays, streak } = calcStats(records)

  const today = getToday()
  const todayCount = records
    .filter((r) => r.date === today)
    .reduce((sum, r) => sum + r.count, 0)

  app.innerHTML = `
    <div class="page">
      <header class="page-header">
        <div>
          <h1 class="page-title">念经打卡</h1>
          <p class="page-subtitle">安住当下，一日一修</p>
        </div>
        <div class="header-date">${formatDateDisplay(today)}</div>
      </header>

      <section class="stats-section">
        <div class="stat-card">
          <div class="stat-label">今日累计遍数</div>
          <div class="stat-value">${todayCount}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">连续打卡天数</div>
          <div class="stat-value">${streak}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">总打卡天数</div>
          <div class="stat-value">${totalDays}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">累计遍数</div>
          <div class="stat-value">${totalCount}</div>
        </div>
      </section>

      <section class="form-section">
        <h2 class="section-title">今日打卡</h2>
        <form id="chant-form" class="chant-form">
          <div class="form-row">
            <label class="field-label" for="date">日期</label>
            <input id="date" name="date" type="date" class="field-input" value="${today}" />
          </div>

          <div class="form-row">
            <label class="field-label" for="scripture-select">经文</label>
            <div class="scripture-row">
              <select id="scripture-select" name="scripture-select" class="field-input">
                <option value="心经">心经</option>
                <option value="金刚经">金刚经</option>
                <option value="大悲咒">大悲咒</option>
                <option value="阿弥陀经">阿弥陀经</option>
                <option value="普门品">普门品</option>
                <option value="药师经">药师经</option>
                <option value="地藏经">地藏经</option>
                <option value="楞严咒">楞严咒</option>
                <option value="other">其他经文（手动输入）</option>
              </select>
              <input
                id="scripture-other"
                name="scripture-other"
                class="field-input scripture-other-input"
                placeholder="请输入经文名称"
                style="display: none"
              />
            </div>
          </div>

          <div class="form-row">
            <label class="field-label" for="count">遍数</label>
            <input id="count" name="count" type="number" min="1" step="1" class="field-input" placeholder="请输入本次念诵遍数" />
          </div>

          <div class="form-row">
            <label class="field-label" for="note">心得（可选）</label>
            <textarea id="note" name="note" rows="2" class="field-input field-textarea" placeholder="可记录当下感受、回向对象等"></textarea>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn-primary">确认打卡</button>
          </div>
          <p class="form-hint" id="form-hint"></p>
        </form>
      </section>

      <section class="history-section">
        <h2 class="section-title">打卡记录</h2>
        ${
          records.length === 0
            ? '<p class="empty-text">还没有任何记录，先为自己念一遍吧。</p>'
            : `<div class="history-list">
                ${renderHistory(records)}
              </div>`
        }
      </section>
    </div>
  `

  const form = document.querySelector<HTMLFormElement>('#chant-form')
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault()
      handleSubmit(records)
    })
  }

  const scriptureSelect = document.querySelector<HTMLSelectElement>('#scripture-select')
  const scriptureOtherInput = document.querySelector<HTMLInputElement>('#scripture-other')
  if (scriptureSelect && scriptureOtherInput) {
    const updateScriptureInputVisibility = () => {
      const isOther = scriptureSelect.value === 'other'
      scriptureOtherInput.style.display = isOther ? '' : 'none'
      if (!isOther) {
        scriptureOtherInput.value = ''
      }
    }
    scriptureSelect.addEventListener('change', updateScriptureInputVisibility)
    updateScriptureInputVisibility()
  }
}

function renderHistory(records: ChantRecord[]): string {
  const byDate = new Map<string, ChantRecord[]>()
  for (const r of records) {
    if (!byDate.has(r.date)) byDate.set(r.date, [])
    byDate.get(r.date)!.push(r)
  }

  const dates = Array.from(byDate.keys()).sort().reverse()

  return dates
    .map((date) => {
      const list = byDate.get(date)!.slice().sort((a, b) => b.createdAt - a.createdAt)
      const total = list.reduce((sum, r) => sum + r.count, 0)
      const items = list
        .map(
          (r) => `
          <div class="history-item">
            <div class="history-main">
              <div class="history-title">${r.scripture || '未填写经文'}</div>
              <div class="history-count">+${r.count} 遍</div>
            </div>
            ${
              r.note
                ? `<div class="history-note">${r.note.replace(/\n/g, '<br />')}</div>`
                : ''
            }
          </div>
        `,
        )
        .join('')

      return `
        <article class="history-day">
          <header class="history-day-header">
            <div>
              <div class="history-day-date">${formatDateDisplay(date)}</div>
              <div class="history-day-sub">共 ${total} 遍</div>
            </div>
          </header>
          <div class="history-day-body">
            ${items}
          </div>
        </article>
      `
    })
    .join('')
}

function handleSubmit(records: ChantRecord[]) {
  const dateInput = document.querySelector<HTMLInputElement>('#date')
  const scriptureSelect = document.querySelector<HTMLSelectElement>('#scripture-select')
  const scriptureOtherInput = document.querySelector<HTMLInputElement>('#scripture-other')
  const countInput = document.querySelector<HTMLInputElement>('#count')
  const noteInput = document.querySelector<HTMLTextAreaElement>('#note')
  const hint = document.querySelector<HTMLParagraphElement>('#form-hint')

  if (!dateInput || !scriptureSelect || !scriptureOtherInput || !countInput || !noteInput || !hint) {
    return
  }

  const date = dateInput.value || getToday()
  const scriptureFromSelect = scriptureSelect.value
  const scripture =
    scriptureFromSelect === 'other'
      ? scriptureOtherInput.value.trim()
      : scriptureFromSelect.trim()
  const countRaw = countInput.value.trim()
  const note = noteInput.value.trim()

  const count = Number.parseInt(countRaw, 10)
  if (!Number.isFinite(count) || count <= 0) {
    hint.textContent = '请填写正确的遍数（必须为正整数）。'
    hint.className = 'form-hint form-hint-error'
    return
  }

  const now = Date.now()
  const newRecord: ChantRecord = {
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    date,
    scripture,
    count,
    note,
    createdAt: now,
  }

  const nextRecords = [...records, newRecord]
  saveRecords(nextRecords)

  countInput.value = ''
  noteInput.value = ''

  hint.textContent = '已为本次念诵打卡，随喜功德。'
  hint.className = 'form-hint form-hint-success'

  render(nextRecords)
}

const initialRecords = loadRecords()
render(initialRecords)
