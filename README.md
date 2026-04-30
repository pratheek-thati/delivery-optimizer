# Delivery Load Optimization System
### Using 0/1 Knapsack Dynamic Programming

---

## Description

A single-page web application that helps logistics managers and delivery drivers select the **best combination of packages** to load into a truck with limited weight capacity.

The system uses the **0/1 Knapsack Dynamic Programming algorithm** to guarantee a mathematically optimal selection — maximizing total profit while never exceeding the vehicle's weight limit.

---

## Algorithm Explanation

### 0/1 Knapsack (Dynamic Programming)

The 0/1 Knapsack problem asks:  
> *Given N items each with a weight and value, and a knapsack of capacity W, which items should you pick to maximize total value without exceeding W?*

**"0/1"** means each item is either taken (1) or not taken (0) — you cannot take a fraction.

#### Recurrence Relation

```
dp[i][w] = max(
  dp[i-1][w],                          // skip item i
  dp[i-1][w - weight[i]] + profit[i]   // take item i (if it fits)
)
```

- `dp[i][w]` = maximum profit using first `i` packages with capacity `w`
- Base case: `dp[0][w] = 0` for all `w` (no packages → no profit)

#### Traceback

After filling the table, trace back from `dp[n][W]` to find which packages were selected:
- If `dp[i][w] != dp[i-1][w]` → package `i` was included

**Time Complexity:** O(n × W)  
**Space Complexity:** O(n × W)

---

## Problem Mapping

| Real-World Concept | Knapsack Term |
|-------------------|---------------|
| Packages           | Items         |
| Package weight     | Weight        |
| Package profit     | Value         |
| Truck capacity     | Constraint W  |

---

## Features

- ✅ Add / delete packages dynamically
- ✅ 0/1 Knapsack DP with full table visualization
- ✅ Optimal path highlighted in the DP table
- ✅ Greedy comparison (profit/weight ratio sort)
- ✅ Load summary with utilization bar
- ✅ Edge case handling (empty list, 0 capacity, no packages fit)
- ✅ Dark theme with orange accents

---

## Default Dataset

| Package          | Weight | Profit |
|-----------------|--------|--------|
| Electronics Box  | 10 kg  | $60    |
| Furniture Item   | 20 kg  | $100   |
| Clothing Package | 5 kg   | $30    |
| Fragile Goods    | 8 kg   | $50    |
| Food Supplies    | 12 kg  | $70    |
| Medical Kit      | 6 kg   | $40    |

Default truck capacity: **30 kg**

---

## How to Run

1. Download or clone this project folder.
2. Open `delivery-optimizer/index.html` in any modern browser.
3. No server, build step, or installation required — it runs entirely in the browser.

---

## File Structure

```
delivery-optimizer/
├── index.html   — UI structure and layout
├── style.css    — Dark theme styling and animations
├── app.js       — UI controller, state management, rendering
├── dp.js        — Knapsack DP engine, greedy algorithm, traceback
└── README.md    — This file
```
