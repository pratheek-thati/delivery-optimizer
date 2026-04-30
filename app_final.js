/**
 * app_final.js — Final Refined Logistics Dashboard Controller
 */

// ─── STATE MANAGEMENT ───
let packages = JSON.parse(localStorage.getItem('logismart_inventory')) || [
  { id: 1, name: "Electronics Box", weight: 10, profit: 60, age: 2 },
  { id: 2, name: "Furniture Item", weight: 20, profit: 100, age: 5 },
  { id: 3, name: "Clothing Package", weight: 5, profit: 30, age: 1 },
  { id: 4, name: "Fragile Goods", weight: 8, profit: 50, age: 8 },
  { id: 5, name: "Food Supplies", weight: 12, profit: 70, age: 3 },
  { id: 6, name: "Medical Kit", weight: 6, profit: 40, age: 0 }
];

let nextId = packages.length > 0 ? Math.max(...packages.map(p => p.id)) + 1 : 1;
let history = JSON.parse(localStorage.getItem('logismart_history')) || [];

// ─── INITIALIZATION ───
document.addEventListener('DOMContentLoaded', () => {
  // DOM REFERENCES
  const pkgNameInput = document.getElementById("pkg-name");
  const pkgWeightInput = document.getElementById("pkg-weight");
  const pkgProfitInput = document.getElementById("pkg-profit");
  const pkgAgeInput = document.getElementById("pkg-age");
  const addPkgBtn = document.getElementById("add-pkg-btn");
  const capacityInput = document.getElementById("truck-capacity");
  const optimizeBtn = document.getElementById("optimize-btn");
  const backBtn = document.getElementById("back-btn");
  const clearInvBtn = document.getElementById("clear-inv-btn");

  renderInventory();
  renderHistory();

  // ─── EVENT LISTENERS ───
  addPkgBtn.addEventListener('click', () => {
    const name = pkgNameInput.value.trim();
    let weight = parseInt(pkgWeightInput.value);
    let profit = parseInt(pkgProfitInput.value);
    let age = parseInt(pkgAgeInput.value);

    if (!name || isNaN(weight) || isNaN(profit) || isNaN(age)) {
      showToast("Please fill all package details correctly.", "error");
      return;
    }

    // Force 2-3 digit range (Max 999)
    weight = Math.min(999, Math.max(1, weight));
    profit = Math.min(999, Math.max(1, profit));
    age = Math.min(999, Math.max(0, age));

    const newPkg = { id: nextId++, name, weight, profit, age };
    packages.push(newPkg);
    saveState();
    renderInventory();
    showToast(`Package "${name}" added to godown.`, "success");

    // Reset form
    pkgNameInput.value = "";
    pkgWeightInput.value = "";
    pkgProfitInput.value = "";
    pkgAgeInput.value = "";
  });

  optimizeBtn.addEventListener('click', () => {
    const capacity = parseInt(capacityInput.value);
    if (isNaN(capacity) || capacity <= 0) {
      showToast("Please enter a valid truck capacity.", "error");
      return;
    }

    if (packages.length === 0) {
      showToast("No packages available to load.", "error");
      return;
    }

    document.getElementById("loading-overlay").classList.remove('hidden');

    setTimeout(() => {
      runOptimization(capacity);
      document.getElementById("loading-overlay").classList.add('hidden');
      showToast("Optimization Complete", "success");
    }, 1200);
  });

  backBtn.addEventListener('click', () => {
    document.querySelector('.dashboard-grid').classList.remove('results-active');
    document.getElementById("result-section").classList.add('hidden');
    document.querySelector(".inventory-panel").classList.remove('hidden');
    document.querySelector('.input-column').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  if (clearInvBtn) {
    clearInvBtn.addEventListener("click", () => {
      if (packages.length === 0) return;
      if (confirm("Are you sure you want to clear the entire inventory?")) {
        packages = [];
        saveState();
        renderInventory();
        showToast("Inventory cleared.", "info");
      }
    });
  }
});

// ─── UTILITIES ───
function getRecommendation(pkg) {
  const age = pkg.age;
  if (age >= 10) return { label: "🔥 Critical", class: "critical" };
  if (age >= 6) return { label: "⭐ High", class: "high" };
  if (age >= 3) return { label: "⬆️ Urgent", class: "urgent" };
  return { label: "🚛 Standard", class: "standard" };
}

function getAdjustedProfit(pkg) {
  const age = pkg.age;
  const ageBonus = Math.min(100, age * 2); 
  const total = pkg.profit + ageBonus;
  return Math.min(999, Math.round(total)); // Strictly cap at 3 digits
}

function saveState() {
  localStorage.setItem('logismart_inventory', JSON.stringify(packages));
  localStorage.setItem('logismart_history', JSON.stringify(history));
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast animate-in`;
  toast.style.borderLeftColor = type === 'success' ? 'var(--success)' : (type === 'error' ? 'var(--danger)' : 'var(--primary)');
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ─── INVENTORY LOGIC ───
function renderInventory() {
  const tbody = document.getElementById("packages-tbody");
  const badge = document.getElementById("pkg-count");
  tbody.innerHTML = "";
  badge.textContent = `${packages.length} Package${packages.length !== 1 ? 's' : ''}`;

  if (packages.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:3rem; color:var(--text-dim);">Godown is empty. Register new packages to begin.</td></tr>';
    return;
  }

  packages.forEach(pkg => {
    const adjProfit = getAdjustedProfit(pkg);
    const reco = getRecommendation(pkg);
    const isOld = pkg.age >= 5;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div class="pkg-name-wrapper">
          <span class="pkg-main-name">${pkg.name}</span>
          <span class="pkg-id">#ID-${pkg.id}</span>
        </div>
      </td>
      <td><strong>${pkg.weight} kg</strong></td>
      <td>₹${pkg.profit}</td>
      <td>
        <span class="badge badge-age ${isOld ? 'badge-alert' : ''}">${pkg.age} Days</span>
      </td>
      <td>
        <span class="badge-recommendation ${reco.class}">${reco.label}</span>
      </td>
      <td><strong style="color:var(--primary)">₹${adjProfit}</strong></td>
      <td>
        <button class="delete-btn" onclick="deletePackage(${pkg.id})">🗑</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function deletePackage(id) {
  packages = packages.filter(p => p.id !== id);
  saveState();
  renderInventory();
  showToast("Package removed.", "info");
}

// ─── OPTIMIZATION ENGINE ───
function runOptimization(capacity) {
  const prepPkgs = packages.map(p => ({
    ...p,
    adjustedProfit: getAdjustedProfit(p)
  }));

  const { dpTable, selectedIds, totalWeight, totalProfit } = solveKnapsack(prepPkgs, capacity);
  const greedy = solveGreedy(prepPkgs, capacity);

  const runData = {
    date: new Date().toLocaleString(),
    selectedCount: selectedIds.size,
    totalProfit: totalProfit,
    totalWeight: totalWeight,
    capacity: capacity
  };
  history.unshift(runData);
  if (history.length > 10) history.pop();
  saveState();
  renderHistory();

  renderResults(prepPkgs, selectedIds, totalWeight, totalProfit, capacity);
  renderComparison(totalProfit, greedy.totalProfit);
  renderDpVisual(dpTable, prepPkgs, capacity, getOptimalPathCells(prepPkgs, capacity, dpTable, selectedIds));

  document.querySelector('.dashboard-grid').classList.add('results-active');
  document.querySelector(".inventory-panel").classList.add('hidden');
  document.querySelector('.input-column').classList.add('hidden');
  document.getElementById("result-section").classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderResults(prepPkgs, selectedIds, totalW, totalP, capacity) {
  const selectedList = document.getElementById('selected-cards');
  const godownList = document.getElementById('skipped-list');
  
  selectedList.innerHTML = "";
  godownList.innerHTML = "";

  prepPkgs.forEach(pkg => {
    const isSelected = selectedIds.has(pkg.id);
    const reco = getRecommendation(pkg);
    const card = `
      <div class="item-card animate-in">
        <div class="item-main">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.25rem;">
            <span class="item-title">${pkg.name}</span>
            <span class="badge-recommendation ${reco.class}" style="font-size:0.6rem; padding:0.2rem 0.4rem;">${reco.label}</span>
          </div>
          <span class="item-meta">Weight: ${pkg.weight}kg</span>
          <span class="item-meta" style="color:${isSelected ? 'var(--success)' : 'var(--danger)'}">${isSelected ? 'Selected' : 'Stored'}: ${pkg.age} days</span>
        </div>
        <div class="item-value">₹${pkg.adjustedProfit}</div>
      </div>
    `;

    if (isSelected) {
      selectedList.innerHTML += card;
    } else {
      godownList.innerHTML += card;
    }
  });

  document.getElementById('total-weight').textContent = `${totalW} kg`;
  document.getElementById('total-profit').textContent = `₹${totalP}`;
  document.getElementById('weight-progress').style.width = `${Math.min((totalW / capacity) * 100, 100)}%`;

  if (selectedIds.size === 0) selectedList.innerHTML = '<p style="color:var(--text-dim); padding:1rem;">No items selected.</p>';
}

function renderComparison(dpP, greedyP) {
  const compText = document.getElementById('profit-comparison');
  const diff = dpP - greedyP;
  compText.innerHTML = diff > 0 ? `🏆 DP outperformed Greedy by <strong>₹${diff}</strong>` : `⚡ Greedy reached optimal solution`;

  document.getElementById('greedy-box').innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center;">
       <div>
         <p style="font-size:0.75rem; color:var(--text-dim)">GREEDY PROFIT</p>
         <h4 style="font-size:1.2rem; color:var(--primary)">₹${greedyP}</h4>
       </div>
       <div style="text-align:right">
         <p style="font-size:0.75rem; color:var(--text-dim)">DP PROFIT</p>
         <h4 style="font-size:1.2rem; color:var(--success)">₹${dpP}</h4>
       </div>
    </div>
  `;
}

function renderDpVisual(dpTable, pkgs, capacity, pathCells) {
  const wrapper = document.getElementById('dp-table-wrapper');
  const n = pkgs.length;
  const W = Math.floor(capacity);
  const displayW = Math.min(W, 60);

  let html = '<table class="dp-table"><thead><tr><th>Pkg/Cap</th>';
  for (let w = 0; w <= displayW; w++) html += `<th>${w}</th>`;
  html += '</tr></thead><tbody>';

  for (let i = 0; i <= n; i++) {
    html += `<tr><td>${i === 0 ? 'None' : pkgs[i-1].name.substring(0,8)}</td>`;
    for (let w = 0; w <= displayW; w++) {
      const isActive = pathCells.has(`${i},${w}`);
      html += `<td class="${isActive ? 'dp-cell-active' : ''}">${dpTable[i][w]}</td>`;
    }
    html += '</tr>';
  }
  html += '</tbody></table>';
  wrapper.innerHTML = html;
}

function renderHistory() {
  const historyList = document.getElementById("history-list");
  historyList.innerHTML = "";
  if (history.length === 0) {
    historyList.innerHTML = '<p class="empty-msg">No previous runs recorded.</p>';
    return;
  }

  history.forEach(run => {
    const card = document.createElement('div');
    card.className = 'history-card';
    card.innerHTML = `
      <div class="history-date">${run.date}</div>
      <div class="history-stats">
        <div>
          <p style="font-size:0.7rem; color:var(--text-dim)">PACKAGES / WEIGHT</p>
          <strong>${run.selectedCount} units / ${run.totalWeight}kg</strong>
        </div>
        <div style="text-align:right">
          <p style="font-size:0.7rem; color:var(--text-dim)">PROFIT</p>
          <span class="history-profit">₹${run.totalProfit}</span>
        </div>
      </div>
    `;
    historyList.appendChild(card);
  });
}
