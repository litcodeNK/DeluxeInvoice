/* ═══════════════════════════════
   DELUXE INVOICE — App Logic
   ═══════════════════════════════ */

const DEFAULT_ITEMS = [
  { item: 'VEH-001', desc: 'Ocean Freight — Vehicle Shipping (US/Canada to Africa)', qty: 1, price: 1800 },
  { item: 'SVC-002', desc: 'Vehicle Sourcing & Purchase Assistance',                 qty: 1, price: 350  },
  { item: 'SVC-003', desc: 'Export Documentation & Title Processing',                qty: 1, price: 250  },
];

/* ── Bootstrap ── */
document.addEventListener('DOMContentLoaded', () => {
  DEFAULT_ITEMS.forEach(addLineItem);
  addEmptyRows(7);
  recalc();
});

/* ── Add a line item row ── */
function addLineItem(data = {}) {
  const tbody = document.getElementById('lineItemsBody');
  const row = document.createElement('tr');
  row.dataset.lineitem = '1';

  const item  = data.item  ?? '';
  const desc  = data.desc  ?? '';
  const qty   = data.qty   ?? '';
  const price = data.price ?? '';
  const total = (qty && price) ? fmt(qty * price) : '';

  row.innerHTML = `
    <td><input class="td-input" type="text" placeholder="ITEM #" value="${item}" /></td>
    <td><input class="td-input" type="text" placeholder="Description…" value="${desc}" /></td>
    <td><input class="td-input right" type="number" placeholder="0" value="${qty}" oninput="calcRowTotal(this)" style="width:60px" /></td>
    <td><input class="td-input right" type="number" placeholder="0.00" value="${price}" oninput="calcRowTotal(this)" /></td>
    <td><input class="td-input total-cell right" type="text" value="${total}" readonly tabindex="-1" /></td>
    <td><button class="btn-del-row" onclick="removeRow(this)" title="Remove row">✕</button></td>
  `;

  tbody.appendChild(row);
  recalc();
}

/* ── Add empty placeholder rows ── */
function addEmptyRows(n) {
  for (let i = 0; i < n; i++) addLineItem();
}

/* ── Row-level total ── */
function calcRowTotal(input) {
  const row   = input.closest('tr');
  const qty   = parseFloat(row.querySelectorAll('input')[2].value) || 0;
  const price = parseFloat(row.querySelectorAll('input')[3].value) || 0;
  const totalCell = row.querySelectorAll('input')[4];
  totalCell.value = (qty && price) ? fmt(qty * price) : '';
  recalc();
}

/* ── Remove a row ── */
function removeRow(btn) {
  btn.closest('tr').remove();
  recalc();
}

/* ── Recalculate all totals ── */
function recalc() {
  let subtotal = 0;
  document.querySelectorAll('#lineItemsBody tr[data-lineitem]').forEach(row => {
    const inputs = row.querySelectorAll('input');
    const qty    = parseFloat(inputs[2].value) || 0;
    const price  = parseFloat(inputs[3].value) || 0;
    subtotal += qty * price;
  });

  const taxRate = parseFloat(document.getElementById('taxRate').value) || 0;
  const tax     = subtotal * (taxRate / 100);

  let sh    = 0;
  let other = 0;

  ['customs','liftgate','priority'].forEach(id => {
    const cb  = document.getElementById(`chk-${id}`);
    const amt = parseFloat(document.getElementById(`amt-${id}`).value) || 0;
    if (cb && cb.checked) other += amt;
  });

  const shCb  = document.getElementById('chk-sh');
  const shAmt = parseFloat(document.getElementById('amt-sh').value) || 0;
  if (shCb && shCb.checked) sh += shAmt;

  const grand = subtotal + tax + sh + other;

  document.getElementById('subtotalDisplay').textContent  = '$' + fmt(subtotal);
  document.getElementById('taxDisplay').textContent       = '$' + fmt(tax);
  document.getElementById('shDisplay').textContent        = sh   ? '$' + fmt(sh)    : '—';
  document.getElementById('otherDisplay').textContent     = other ? '$' + fmt(other) : '—';
  document.getElementById('grandTotalDisplay').textContent = '$' + fmt(grand);
}

/* ── Format number ── */
function fmt(n) {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* ── Generate invoice (print) ── */
function generateInvoice() {
  showToast('Opening print dialog…');
  setTimeout(() => window.print(), 300);
}

/* ── Save as template ── */
function saveTemplate() {
  const data = collectFormData();
  try {
    localStorage.setItem('deluxeinvoice_template', JSON.stringify(data));
    showToast('Template saved to local storage.');
  } catch {
    showToast('Could not save template.');
  }
}

/* ── Clear invoice ── */
function clearInvoice() {
  if (!confirm('Clear all fields and line items?')) return;
  document.getElementById('lineItemsBody').innerHTML = '';
  addEmptyRows(10);
  recalc();
  showToast('Invoice cleared.');
}

/* ── Collect form data ── */
function collectFormData() {
  const items = [];
  document.querySelectorAll('#lineItemsBody tr[data-lineitem]').forEach(row => {
    const inputs = row.querySelectorAll('input');
    items.push({
      item:  inputs[0].value,
      desc:  inputs[1].value,
      qty:   inputs[2].value,
      price: inputs[3].value,
    });
  });

  return {
    date:      document.getElementById('invDate').value,
    number:    document.getElementById('invNumber').value,
    custId:    document.getElementById('custId').value,
    taxRate:   document.getElementById('taxRate').value,
    items,
  };
}

/* ── Toast notification ── */
function showToast(msg, duration = 2400) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('visible');
  setTimeout(() => t.classList.remove('visible'), duration);
}
