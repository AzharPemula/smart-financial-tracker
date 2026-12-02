const DEFAULT_TX = [
  { id: 1, desc: 'Gaji Proyek Freelance Web', amount: 3500000, type: 'income', category: 'Penghasilan' },
  { id: 2, desc: 'Belanja Bahan Pokok & Kopi', amount: 425000, type: 'expense', category: 'Makanan' },
  { id: 3, desc: 'Paket Internet Bulanan', amount: 320000, type: 'expense', category: 'Tagihan' },
  { id: 4, desc: 'Transportasi Harian', amount: 185000, type: 'expense', category: 'Transport' },
];

let transactions = JSON.parse(localStorage.getItem('azhar_fin_tx') || 'null') || DEFAULT_TX;
let budgetLimit = Number(localStorage.getItem('azhar_fin_budget') || 3000000);

const budgetLimitInput = document.getElementById('budgetLimitInput');
budgetLimitInput.value = String(budgetLimit);

function formatRp(num) {
  return 'Rp ' + num.toLocaleString('id-ID');
}

function saveState() {
  localStorage.setItem('azhar_fin_tx', JSON.stringify(transactions));
  localStorage.setItem('azhar_fin_budget', String(budgetLimit));
}

function renderApp() {
  const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  document.getElementById('netBalance').textContent = formatRp(balance);
  document.getElementById('totalIncome').textContent = `+ ${formatRp(income)}`;
  document.getElementById('totalExpense').textContent = `- ${formatRp(expense)}`;

  const pct = budgetLimit > 0 ? Math.round((expense / budgetLimit) * 100) : 0;
  document.getElementById('budgetPercent').textContent = `${pct}%`;
  const fill = document.getElementById('budgetFill');
  fill.style.width = `${Math.min(pct, 100)}%`;
  fill.className = 'budget-fill' + (pct >= 100 ? ' over' : pct >= 75 ? ' warn' : '');

  const alertEl = document.getElementById('budgetAlert');
  if (pct >= 100) alertEl.textContent = '⚠️ Pengeluaran sudah melebihi batas anggaran bulanan!';
  else if (pct >= 75) alertEl.textContent = '⚡ Perhatian: Pengeluaran sudah mencapai lebih dari 75% anggaran.';
  else alertEl.textContent = '';

  document.getElementById('txList').innerHTML = transactions.map(t => `
    <li class="tx-item">
      <div>
        <div class="tx-title">${t.desc}</div>
        <div class="tx-cat">${t.category}</div>
      </div>
      <div class="tx-right">
        <span class="tx-amt ${t.type === 'income' ? 'amt-income' : 'amt-expense'}">
          ${t.type === 'income' ? '+' : '-'} ${formatRp(t.amount)}
        </span>
        <button class="del-btn" onclick="deleteTx(${t.id})" title="Hapus">&times;</button>
      </div>
    </li>
  `).join('');
}

window.deleteTx = function(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveState();
  renderApp();
};

document.getElementById('txForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const desc = document.getElementById('txDesc').value.trim();
  const amount = Number(document.getElementById('txAmount').value);
  const type = document.getElementById('txType').value;
  const category = document.getElementById('txCategory').value;
  if (!desc || amount <= 0) return;

  transactions.unshift({ id: Date.now(), desc, amount, type, category });
  e.target.reset();
  saveState();
  renderApp();
});

budgetLimitInput.addEventListener('change', (e) => {
  const val = Number(e.target.value);
  if (val >= 100000) {
    budgetLimit = val;
    saveState();
    renderApp();
  }
});

document.getElementById('clearTxBtn').addEventListener('click', () => {
  transactions = JSON.parse(JSON.stringify(DEFAULT_TX));
  saveState();
  renderApp();
});

renderApp();
