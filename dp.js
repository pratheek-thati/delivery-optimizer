/**
 * dp.js — Professional Knapsack Optimization Engine
 */

/**
 * Solve 0/1 Knapsack using Bottom-Up Dynamic Programming.
 * @param {Array} packages - Array of { id, weight, adjustedProfit }
 * @param {number} capacity - Truck capacity (kg)
 * @returns {Object} { dpTable, selectedIds, totalWeight, totalProfit }
 */
function solveKnapsack(packages, capacity) {
  const n = packages.length;
  const W = Math.floor(capacity); // Ensure integer capacity for DP index

  // Standard 0/1 Knapsack DP Table initialization
  // dp[i][w] represents max profit with first i items and capacity w
  const dp = Array.from({ length: n + 1 }, () => new Array(W + 1).fill(0));

  // Fill the DP table
  for (let i = 1; i <= n; i++) {
    const pkg = packages[i - 1];
    const weight = Math.max(1, Math.round(pkg.weight)); // Normalize weight to integer
    const profit = pkg.adjustedProfit; // Use adjusted profit for optimization

    for (let w = 0; w <= W; w++) {
      if (weight <= w) {
        // Decision: Max of (Exclude item, Include item)
        dp[i][w] = Math.max(dp[i - 1][w], dp[i - 1][w - weight] + profit);
      } else {
        // Item too heavy, must exclude
        dp[i][w] = dp[i - 1][w];
      }
    }
  }

  // Traceback to identify selected packages
  const selectedIds = new Set();
  let currentW = W;
  for (let i = n; i > 0; i--) {
    // If the value changed from the row above, the item was included
    if (dp[i][currentW] !== dp[i - 1][currentW]) {
      const pkg = packages[i - 1];
      selectedIds.add(pkg.id);
      currentW -= Math.max(1, Math.round(pkg.weight));
    }
  }

  // Calculate totals for verification
  let totalWeight = 0;
  let totalProfit = 0;
  packages.forEach(p => {
    if (selectedIds.has(p.id)) {
      totalWeight += Math.max(1, Math.round(p.weight));
      totalProfit += p.adjustedProfit;
    }
  });

  return { dpTable: dp, selectedIds, totalWeight, totalProfit };
}

/**
 * Solve using Greedy approach (Profit/Weight ratio).
 * Used for comparison to highlight DP optimality.
 */
function solveGreedy(packages, capacity) {
  // Sort by Adjusted Profit / Weight ratio descending
  const sorted = [...packages].sort((a, b) => 
    (b.adjustedProfit / b.weight) - (a.adjustedProfit / a.weight)
  );

  let remaining = capacity;
  let totalProfit = 0;
  let totalWeight = 0;
  const selectedIds = new Set();

  for (const pkg of sorted) {
    const w = Math.max(1, Math.round(pkg.weight));
    if (w <= remaining) {
      selectedIds.add(pkg.id);
      remaining -= w;
      totalProfit += pkg.adjustedProfit;
      totalWeight += w;
    }
  }

  return { selectedIds, totalProfit, totalWeight };
}

/**
 * Returns set of "row,col" strings for the optimal path in the DP table.
 */
function getOptimalPathCells(packages, capacity, dpTable, selectedIds) {
  const path = new Set();
  let w = Math.floor(capacity);
  const n = packages.length;

  for (let i = n; i > 0; i--) {
    path.add(`${i},${w}`);
    if (selectedIds.has(packages[i - 1].id)) {
      w -= Math.max(1, Math.round(packages[i - 1].weight));
    }
  }
  path.add(`0,${w}`);
  return path;
}
