// Lumbung — Anggaran Rumah Tangga
// Aplikasi satu halaman (hash routing), tanpa pustaka luar, tanpa jaringan.
// Data tersimpan di localStorage; tombol "Reset data contoh" mengembalikan data awal.

import { CATEGORIES, MONTHS, MONTHLY_HISTORY, seed, fmtRp, fmtDate, monthLabel } from './data.js';

const STORE_KEY = 'lumbung-keluarga-v1';
const TODAY = '2026-11-26'; // tanggal "hari ini" untuk contoh data November 2026

let state = load();
if (!localStorage.getItem(STORE_KEY)) save(); // simpan data contoh sejak kunjungan pertama
let editingId = null;      // id transaksi yang sedang diubah, atau null
let txFilter = { category: 'semua', month: '2026-11', q: '' };

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1 && Array.isArray(parsed.expenses)) return parsed;
    }
  } catch { /* abaikan: pakai data awal */ }
  return seed();
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* abaikan */ }
}
const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function totals(month) {
  const income = state.income.filter((i) => i.date.startsWith(month)).reduce((s, i) => s + i.amount, 0);
  const expense = state.expenses.filter((e) => e.date.startsWith(month)).reduce((s, e) => s + e.amount, 0);
  return { income, expense, balance: income - expense };
}
function spentByCategory(month) {
  const out = {};
  for (const e of state.expenses) {
    if (e.date.startsWith(month)) out[e.category] = (out[e.category] || 0) + e.amount;
  }
  return out;
}
function showToast(msg) {
  const old = $('.toast');
  if (old) old.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

// ---------- Grafik (canvas, digambar sendiri) ----------
function drawDonut(canvas, spent) {
  const dpr = window.devicePixelRatio || 1;
  const size = canvas.clientWidth || 300;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r * 0.62;
  const entries = Object.entries(spent).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  if (!total) { ctx.fillStyle = '#6d7a72'; ctx.font = '14px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Belum ada pengeluaran', cx, cy); return; }
  let a = -Math.PI / 2;
  for (const [cat, v] of entries) {
    const sweep = (v / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a, a + sweep);
    ctx.closePath();
    ctx.fillStyle = CATEGORIES[cat].color;
    ctx.fill();
    a += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#22312a';
  ctx.font = 'bold 20px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(fmtRp(total), cx, cy - 4);
  ctx.fillStyle = '#6d7a72';
  ctx.font = '13px system-ui';
  ctx.fillText('Total pengeluaran', cx, cy + 18);
}

function drawBars(canvas, rows) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 600;
  const h = 260;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.height = h + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const max = Math.max(...rows.flatMap((r) => [r.income, r.expense])) * 1.1;
  const padL = 8, padB = 28, padT = 12;
  const groupW = (w - padL * 2) / rows.length;
  const barW = Math.min(26, groupW / 3);
  ctx.font = '12px system-ui';
  ctx.textAlign = 'center';
  rows.forEach((r, i) => {
    const x = padL + i * groupW + groupW / 2;
    const ih = (r.income / max) * (h - padT - padB);
    const eh = (r.expense / max) * (h - padT - padB);
    ctx.fillStyle = '#1e4d3a';
    ctx.fillRect(x - barW - 3, h - padB - ih, barW, ih);
    ctx.fillStyle = '#c65a3a';
    ctx.fillRect(x + 3, h - padB - eh, barW, eh);
    ctx.fillStyle = '#22312a';
    ctx.fillText(r.label, x, h - 8);
    ctx.fillStyle = '#6d7a72';
    ctx.font = '11px system-ui';
    ctx.fillText((r.income / 1e6).toFixed(1) + ' jt', x - barW / 2 - 3, h - padB - ih - 5);
    ctx.fillText((r.expense / 1e6).toFixed(1) + ' jt', x + barW / 2 + 3, h - padB - eh - 5);
    ctx.font = '12px system-ui';
  });
}

// ---------- Tampilan ----------
function nav(active) {
  const links = [
    ['#/', 'Dasbor'], ['#/transaksi', 'Transaksi'], ['#/anggaran', 'Anggaran'],
    ['#/tujuan', 'Tujuan'], ['#/tagihan', 'Tagihan'], ['#/laporan', 'Laporan'],
  ];
  return links.map(([href, label]) =>
    `<a href="${href}" class="${active === href ? 'active' : ''}">${label}</a>`).join('');
}

function budgetRows(spent, limit = null) {
  const rows = Object.keys(CATEGORIES).map((cat) => {
    const spentAmt = spent[cat] || 0;
    const budget = state.budgets[cat] || 0;
    const pct = budget ? Math.round((spentAmt / budget) * 100) : 0;
    const cls = pct > 100 ? 'over' : pct >= 85 ? 'warn' : '';
    const over = spentAmt > budget;
    return { cat, spentAmt, budget, pct, cls, over };
  }).sort((a, b) => b.spentAmt - a.spentAmt);
  const list = limit ? rows.slice(0, limit) : rows;
  return list.map(({ cat, spentAmt, budget, pct, cls, over }) => `
    <div class="budget-row">
      <div class="top"><b><span class="dot" style="background:${CATEGORIES[cat].color}"></span>${CATEGORIES[cat].label}</b><span class="num">${pct}%</span></div>
      <div class="bar"><span class="${cls}" style="width:${Math.min(pct, 100)}%"></span></div>
      <div class="meta"><span class="num">${fmtRp(spentAmt)} dari ${fmtRp(budget)}</span>${over ? `<span class="over-txt">Lewat ${fmtRp(spentAmt - budget)}</span>` : `<span>Sisa ${fmtRp(budget - spentAmt)}</span>`}</div>
    </div>`).join('');
}

function viewDashboard() {
  const m = state.currentMonth;
  const t = totals(m);
  const spent = spentByCategory(m);
  const rate = t.income ? Math.round((t.balance / t.income) * 100) : 0;
  const recent = [...state.expenses].filter((e) => e.date.startsWith(m)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const unpaid = state.bills.filter((b) => !b.paid);
  const nextBill = unpaid.sort((a, b) => a.due - b.due)[0];
  return `
  <div class="page-head">
    <div><h1>Dasbor — ${monthLabel(m)}</h1>
    <p class="muted">${esc(state.household)} · ${state.members} anggota keluarga · Semua angka dalam Rupiah.</p></div>
    <span class="pill">Tabungan bulan ini ${rate}% dari pemasukan</span>
  </div>
  <div class="grid c3">
    <div class="card stat income"><div class="label">Pemasukan</div><div class="value num">${fmtRp(t.income)}</div><div class="note">Gaji Rp 9.500.000 + freelance Rp 3.000.000</div></div>
    <div class="card stat expense"><div class="label">Pengeluaran</div><div class="value num">${fmtRp(t.expense)}</div><div class="note">${state.expenses.filter((e) => e.date.startsWith(m)).length} transaksi tercatat</div></div>
    <div class="card stat balance"><div class="label">Sisa / Tabungan</div><div class="value num">${fmtRp(t.balance)}</div><div class="note">${rate}% dari pemasukan disisihkan</div></div>
  </div>
  <div class="grid c2wide" style="margin-top:1rem">
    <div class="card">
      <h2>Pengeluaran per kategori <span class="sub">Klik kategori di halaman Transaksi untuk melihat rinciannya.</span></h2>
      <div class="grid donut-grid" style="grid-template-columns: 240px 1fr; align-items:center">
        <canvas class="chart" id="donut" aria-label="Diagram pengeluaran per kategori"></canvas>
        <div>${Object.keys(CATEGORIES).map((cat) => {
          const v = spent[cat] || 0;
          const pct = t.expense ? Math.round((v / t.expense) * 100) : 0;
          return `<div class="kv"><span class="k"><span class="dot" style="background:${CATEGORIES[cat].color}"></span>${CATEGORIES[cat].label}</span><b class="num">${fmtRp(v)} · ${pct}%</b></div>`;
        }).join('')}</div>
      </div>
    </div>
    <div class="card">
      <h2>Anggaran bulan ini</h2>
      ${budgetRows(spent, 4)}
      <p style="margin-top:.8rem"><a href="#/anggaran">Lihat semua anggaran →</a></p>
    </div>
  </div>
  <div class="grid c2" style="margin-top:1rem">
    <div class="card">
      <h2>Transaksi terbaru</h2>
      ${recent.map((e) => `<div class="kv"><span class="k">${fmtDate(e.date)} — ${esc(e.desc)}</span><b class="num">−${fmtRp(e.amount)}</b></div>`).join('')}
      <p style="margin-top:.8rem"><a href="#/transaksi">Semua transaksi →</a></p>
    </div>
    <div class="card">
      <h2>Tagihan</h2>
      ${nextBill
        ? `<p>Tagihan berikutnya: <b>${esc(nextBill.name)}</b> — <span class="num">${fmtRp(nextBill.amount)}</span>, jatuh tempo tanggal ${nextBill.due} ${monthLabel(m)}.</p>`
        : `<p>Semua tagihan bulan ini sudah lunas. 🎉</p>`}
      <p>${unpaid.length} tagihan belum dibayar · ${state.bills.filter((b) => b.paid).length} sudah lunas.</p>
      <p><a href="#/tagihan">Kelola tagihan →</a></p>
      <h2 style="margin-top:1rem">Tujuan menabung</h2>
      ${state.goals.slice(0, 2).map((g) => `<div class="kv"><span class="k">${esc(g.name)}</span><b class="num">${fmtRp(g.saved)} / ${fmtRp(g.target)}</b></div>`).join('')}
      <p style="margin-top:.8rem"><a href="#/tujuan">Semua tujuan →</a></p>
    </div>
  </div>`;
}

function txRow(e) {
  const cat = CATEGORIES[e.category];
  return `<tr>
    <td>${fmtDate(e.date)}</td>
    <td>${esc(e.desc)}</td>
    <td><span class="cat-tag" style="background:${cat.color}22;color:${cat.color}">${cat.label}</span></td>
    <td class="amount num">−${fmtRp(e.amount)}</td>
    <td style="white-space:nowrap">
      <button class="btn ghost small" data-edit="${e.id}">Ubah</button>
      <button class="btn danger small" data-del="${e.id}">Hapus</button>
    </td>
  </tr>`;
}

function viewTransaksi() {
  const filtered = state.expenses.filter((e) => {
    if (txFilter.month !== 'semua' && !e.date.startsWith(txFilter.month)) return false;
    if (txFilter.category !== 'semua' && e.category !== txFilter.category) return false;
    if (txFilter.q && !e.desc.toLowerCase().includes(txFilter.q.toLowerCase())) return false;
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date));
  const total = filtered.reduce((s, e) => s + e.amount, 0);
  const editing = editingId ? state.expenses.find((e) => e.id === editingId) : null;
  return `
  <div class="page-head">
    <div><h1>Transaksi</h1><p class="muted">Catat setiap pemasukan dan pengeluaran. Semua perubahan langsung memperbarui dasbor, anggaran, dan laporan.</p></div>
    <span class="pill">${filtered.length} transaksi · Total ${fmtRp(total)}</span>
  </div>
  <div class="card" style="margin-bottom:1rem">
    <h2>${editing ? 'Ubah transaksi' : 'Tambah transaksi'}</h2>
    <form id="tx-form">
      <div class="row">
        <div class="field"><label for="f-date">Tanggal</label><input id="f-date" type="date" value="${editing ? editing.date : TODAY}" required></div>
        <div class="field"><label for="f-type">Jenis</label><select id="f-type"><option value="expense" ${!editing || editing.type !== 'income' ? 'selected' : ''}>Pengeluaran</option><option value="income">Pemasukan</option></select></div>
        <div class="field"><label for="f-cat">Kategori</label><select id="f-cat">${Object.entries(CATEGORIES).map(([k, c]) => `<option value="${k}" ${editing && editing.category === k ? 'selected' : ''}>${c.label}</option>`).join('')}</select></div>
        <div class="field"><label for="f-amount">Jumlah (Rp)</label><input id="f-amount" type="number" min="1000" step="500" placeholder="cth 125000" value="${editing ? editing.amount : ''}" required></div>
      </div>
      <div class="field"><label for="f-desc">Keterangan</label><input id="f-desc" type="text" maxlength="80" placeholder="cth Belanja mingguan — pasar" value="${editing ? esc(editing.desc) : ''}" required></div>
      <div class="row">
        <button class="btn" type="submit">${editing ? 'Simpan perubahan' : 'Tambah transaksi'}</button>
        ${editing ? `<button class="btn ghost" type="button" id="cancel-edit">Batal</button>` : ''}
      </div>
    </form>
  </div>
  <div class="card">
    <div class="toolbar">
      <div class="field"><label for="flt-month">Bulan</label><select id="flt-month"><option value="semua">Semua bulan</option>${MONTHS.map((m) => `<option value="${m.id}" ${txFilter.month === m.id ? 'selected' : ''}>${m.label}</option>`).join('')}</select></div>
      <div class="field"><label for="flt-cat">Kategori</label><select id="flt-cat"><option value="semua">Semua kategori</option>${Object.entries(CATEGORIES).map(([k, c]) => `<option value="${k}" ${txFilter.category === k ? 'selected' : ''}>${c.label}</option>`).join('')}</select></div>
      <div class="field"><label for="flt-q">Cari keterangan</label><input id="flt-q" type="search" placeholder="cth bensin, pasar…" value="${esc(txFilter.q)}"></div>
    </div>
    <div style="overflow-x:auto">
    <table class="tx">
      <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="amount">Jumlah</th><th>Aksi</th></tr></thead>
      <tbody>${filtered.length ? filtered.map(txRow).join('') : `<tr><td colspan="5"><div class="empty">Tidak ada transaksi yang cocok dengan filter ini.</div></td></tr>`}</tbody>
    </table>
    </div>
  </div>`;
}

function viewAnggaran() {
  const m = state.currentMonth;
  const spent = spentByCategory(m);
  const totalBudget = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const totalSpent = Object.values(spent).reduce((s, v) => s + v, 0);
  return `
  <div class="page-head">
    <div><h1>Anggaran — ${monthLabel(m)}</h1><p class="muted">Tetapkan batas belanja per kategori. Bilah akan berubah warna saat mendekati batas, dan merah saat lewat.</p></div>
    <span class="pill">Terpakai ${fmtRp(totalSpent)} dari ${fmtRp(totalBudget)}</span>
  </div>
  <div class="card">
    ${Object.keys(CATEGORIES).map((cat) => {
      const spentAmt = spent[cat] || 0;
      const budget = state.budgets[cat] || 0;
      const pct = budget ? Math.round((spentAmt / budget) * 100) : 0;
      const cls = pct > 100 ? 'over' : pct >= 85 ? 'warn' : '';
      return `<div class="budget-row">
        <div class="top"><b><span class="dot" style="background:${CATEGORIES[cat].color}"></span>${CATEGORIES[cat].label}</b><span class="num">${pct}% · ${fmtRp(spentAmt)} / ${fmtRp(budget)}</span></div>
        <div class="bar"><span class="${cls}" style="width:${Math.min(pct, 100)}%"></span></div>
        <div class="meta"><span>${pct > 100 ? `Lewat anggaran ${fmtRp(spentAmt - budget)}` : `Sisa ${fmtRp(budget - spentAmt)}`}</span>
        <span>Ubah batas: <input type="number" min="0" step="50000" value="${budget}" data-budget="${cat}" style="width:9.5rem;display:inline-block" aria-label="Batas anggaran ${CATEGORIES[cat].label}"> <button class="btn small" data-save-budget="${cat}">Simpan</button></span></div>
      </div>`;
    }).join('')}
  </div>`;
}

function viewTujuan() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <div class="page-head">
    <div><h1>Tujuan Menabung</h1><p class="muted">Setiap rupiah yang disisihkan punya tujuan. Tambah dana kapan saja — progres langsung berubah.</p></div>
    <span class="pill gold">Terkumpul ${fmtRp(totalSaved)} dari ${fmtRp(totalTarget)}</span>
  </div>
  <div class="grid c2">
    ${state.goals.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return `<div class="card goal">
        <h2>${esc(g.name)}</h2>
        <p class="muted small">${esc(g.note)}</p>
        <div class="pct num">${pct}%</div>
        <div class="bar"><span style="width:${Math.min(pct, 100)}%"></span></div>
        <div class="meta" style="display:flex;justify-content:space-between;font-size:.9rem;color:var(--muted)"><span class="num">${fmtRp(g.saved)}</span><span class="num">Target ${fmtRp(g.target)}</span></div>
        <div class="addfunds">
          <input type="number" min="10000" step="10000" placeholder="Tambah dana (Rp)" data-goal-amount="${g.id}" aria-label="Jumlah dana untuk ${esc(g.name)}">
          <button class="btn small" data-add-goal="${g.id}">Tambah dana</button>
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

function billStatus(b) {
  if (b.paid) return '<span class="status paid">Lunas</span>';
  if (b.due < 26) return '<span class="status late">Terlambat</span>';
  return '<span class="status due">Jatuh tempo</span>';
}

function viewTagihan() {
  const m = state.currentMonth;
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const sorted = [...state.bills].sort((a, b) => a.due - b.due);
  return `
  <div class="page-head">
    <div><h1>Tagihan — ${monthLabel(m)}</h1><p class="muted">Semua tagihan rutin keluarga dalam satu daftar. Tandai lunas begitu dibayar.</p></div>
    <span class="pill ${unpaid.length ? 'warn' : ''}">${unpaid.length ? `${unpaid.length} belum dibayar · ${fmtRp(unpaidTotal)}` : 'Semua lunas 🎉'}</span>
  </div>
  <div class="card">
    ${sorted.map((b) => `<div class="bill-row">
      <div class="name"><b>${esc(b.name)}</b><span>Jatuh tempo tanggal ${b.due} ${monthLabel(m)}</span></div>
      <b class="num">${fmtRp(b.amount)}</b>
      ${billStatus(b)}
      <button class="btn ${b.paid ? 'ghost' : ''} small" data-toggle-bill="${b.id}">${b.paid ? 'Batalkan lunas' : 'Tandai lunas'}</button>
    </div>`).join('')}
  </div>
  <p class="muted small" style="margin-top:.75rem">Tagihan yang terlambat ditandai merah. Daftar ini memakai tanggal "hari ini" 26 November 2026 dari data contoh.</p>`;
}

function viewLaporan() {
  const rows = MONTHLY_HISTORY.map((h) => ({ ...h, label: monthLabel(h.month).split(' ')[0] }));
  const best = rows.reduce((a, b) => (a.income - a.expense) > (b.income - b.expense) ? a : b);
  const nov = totals('2026-11');
  const avgExpense = Math.round(rows.reduce((s, r) => s + r.expense, 0) / rows.length);
  return `
  <div class="page-head">
    <div><h1>Laporan — Juni s.d. November 2026</h1><p class="muted">Pemasukan dan pengeluaran enam bulan terakhir. Hijau pemasukan, oranye pengeluaran.</p></div>
    <span class="pill">Rata-rata pengeluaran ${fmtRp(avgExpense)}/bulan</span>
  </div>
  <div class="card" style="margin-bottom:1rem">
    <h2>Pemasukan vs pengeluaran</h2>
    <div class="chart-wrap"><canvas class="chart" id="bars" aria-label="Grafik batang pemasukan dan pengeluaran per bulan"></canvas></div>
    <p class="small muted"><span style="color:#1e4d3a;font-weight:700">■</span> Pemasukan &nbsp; <span style="color:#c65a3a;font-weight:700">■</span> Pengeluaran</p>
  </div>
  <div class="grid c2">
    <div class="card">
      <h2>Per bulan</h2>
      ${rows.map((r) => `<div class="kv"><span class="k">${monthLabel(r.month)}</span><span class="num">+${fmtRp(r.income)} · −${fmtRp(r.expense)} · <b>Sisa ${fmtRp(r.income - r.expense)}</b></span></div>`).join('')}
    </div>
    <div class="card">
      <h2>Yang bisa dipetik</h2>
      <div class="insight"><b>Bulan paling hemat: ${monthLabel(best.month)}.</b> Sisa ${fmtRp(best.income - best.expense)} — pengeluaran ditekan di bawah Rp 10 juta.</div>
      <p style="margin-top:.8rem">November 2026: sisa <b class="num">${fmtRp(nov.balance)}</b> dari pemasukan ${fmtRp(nov.income)}. Kategori terbesar bulan ini adalah <b>Makanan &amp; Belanja</b> — belanja mingguan di pasar empat kali sebulan.</p>
      <p>Jika pola ini bertahan, dana darurat (target Rp 20.000.000) tercapai sekitar <b>April 2027</b>.</p>
    </div>
  </div>`;
}

const VIEWS = {
  '/': viewDashboard,
  '/transaksi': viewTransaksi,
  '/anggaran': viewAnggaran,
  '/tujuan': viewTujuan,
  '/tagihan': viewTagihan,
  '/laporan': viewLaporan,
};

function render() {
  const hash = location.hash || '#/';
  const path = hash.replace(/^#/, '') || '/';
  const view = VIEWS[path] || VIEWS['/'];
  const app = $('#app');
  app.innerHTML = view();
  document.querySelectorAll('nav.main a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + (VIEWS[path] ? path : '/'));
  });
  const donut = $('#donut');
  if (donut) drawDonut(donut, spentByCategory(state.currentMonth));
  const bars = $('#bars');
  if (bars) drawBars(bars, MONTHLY_HISTORY.map((h) => ({ ...h, label: monthLabel(h.month).split(' ')[0] })));
  bindView();
  window.scrollTo(0, 0);
}

function bindView() {
  const form = $('#tx-form');
  if (form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const date = $('#f-date').value;
      const type = $('#f-type').value;
      const category = $('#f-cat').value;
      const amount = Math.round(Number($('#f-amount').value));
      const desc = $('#f-desc').value.trim();
      if (!date || !amount || amount <= 0 || !desc) { showToast('Lengkapi semua isian dengan benar.'); return; }
      if (type === 'income') {
        if (editingId) {
          const old = state.expenses.find((e) => e.id === editingId);
          if (old) state.expenses = state.expenses.filter((e) => e.id !== editingId);
          state.income.push({ id: editingId, date, source: desc, amount });
        } else {
          state.income.push({ id: 'in-' + Date.now(), date, source: desc, amount });
        }
      } else {
        if (editingId) {
          const e = state.expenses.find((x) => x.id === editingId);
          if (e) Object.assign(e, { date, category, amount, desc });
        } else {
          state.expenses.push({ id: 'e' + Date.now(), date, category, desc, amount });
        }
      }
      editingId = null;
      save();
      render();
      showToast('Transaksi tersimpan — dasbor dan anggaran ikut diperbarui.');
    });
    const cancel = $('#cancel-edit');
    if (cancel) cancel.addEventListener('click', () => { editingId = null; render(); });
  }
  const fm = $('#flt-month');
  if (fm) fm.addEventListener('change', () => { txFilter.month = fm.value; render(); });
  const fc = $('#flt-cat');
  if (fc) fc.addEventListener('change', () => { txFilter.category = fc.value; render(); });
  const fq = $('#flt-q');
  if (fq) fq.addEventListener('change', () => { txFilter.q = fq.value; render(); });
  document.querySelectorAll('[data-edit]').forEach((btn) => btn.addEventListener('click', () => {
    editingId = btn.dataset.edit;
    render();
    $('#tx-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  document.querySelectorAll('[data-del]').forEach((btn) => btn.addEventListener('click', () => {
    const e = state.expenses.find((x) => x.id === btn.dataset.del);
    if (e && confirm(`Hapus transaksi "${e.desc}" (${fmtRp(e.amount)})?`)) {
      state.expenses = state.expenses.filter((x) => x.id !== e.id);
      save();
      render();
      showToast('Transaksi dihapus.');
    }
  }));
  document.querySelectorAll('[data-save-budget]').forEach((btn) => btn.addEventListener('click', () => {
    const cat = btn.dataset.saveBudget;
    const input = document.querySelector(`[data-budget="${cat}"]`);
    const v = Math.round(Number(input.value));
    if (!Number.isFinite(v) || v < 0) { showToast('Batas anggaran harus angka 0 atau lebih.'); return; }
    state.budgets[cat] = v;
    save();
    render();
    showToast(`Anggaran ${CATEGORIES[cat].label} diubah menjadi ${fmtRp(v)}.`);
  }));
  document.querySelectorAll('[data-add-goal]').forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.dataset.addGoal;
    const input = document.querySelector(`[data-goal-amount="${id}"]`);
    const v = Math.round(Number(input.value));
    if (!Number.isFinite(v) || v <= 0) { showToast('Masukkan jumlah dana lebih dari Rp 0.'); return; }
    const g = state.goals.find((x) => x.id === id);
    g.saved += v;
    save();
    render();
    showToast(`${fmtRp(v)} ditambahkan ke ${g.name}.`);
  }));
  document.querySelectorAll('[data-toggle-bill]').forEach((btn) => btn.addEventListener('click', () => {
    const b = state.bills.find((x) => x.id === btn.dataset.toggleBill);
    b.paid = !b.paid;
    save();
    render();
    showToast(b.paid ? `${b.name} ditandai lunas.` : `${b.name} dikembalikan ke belum dibayar.`);
  }));
}

document.addEventListener('DOMContentLoaded', () => {
  const reset = $('#reset-data');
  if (reset) reset.addEventListener('click', () => {
    if (confirm('Kembalikan semua data ke contoh awal? Perubahanmu akan hilang.')) {
      state = seed();
      editingId = null;
      save();
      render();
      showToast('Data contoh dipulihkan.');
    }
  });
  window.addEventListener('hashchange', render);
  render();
});
