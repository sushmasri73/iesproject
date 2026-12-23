// SmartStock AI - Background Service Worker (Manifest V3)
// Handles API calls to the Python Hybrid ML backend (XGBoost + LSTM + RF + SHAP)
// and falls back to deterministic local simulation if the backend is offline.

const DEFAULT_SETTINGS = {
  apiUrl: "http://localhost:8000/predict",
  streamlitUrl: "http://localhost:8501",
  showOverlay: true,
  leadTimeDays: 5,
  serviceLevelZ: 1.65 // 95% service level
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["settings"], (res) => {
    if (!res.settings) {
      chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
    }
  });
});

// Compute deterministic local hybrid forecast + SHAP + inventory optimization
// Used when the local Python FastAPI server is not running.
function computeLocalSimulation(payload, settings) {
  const price = Math.max(1, Number(payload.price) || 49.99);
  const discount = Math.min(90, Math.max(0, Number(payload.discount) || 10));
  const currentStock = Math.max(0, Number(payload.currentStock) || 45);
  const avgDailySales = Math.max(1, Number(payload.avgDailySales) || 12);
  const seasonIndex = Number(payload.seasonIndex) || 1.15; // e.g. festival/weekend boost
  const leadTime = Math.max(1, Number(settings.leadTimeDays) || 5);
  const zScore = Number(settings.serviceLevelZ) || 1.65;

  // Individual model predictions (7-day demand)
  const base7d = avgDailySales * 7;
  const discountBoost = 1 + (discount / 100) * 0.85;
  const priceFactor = price > 100 ? 0.92 : price < 30 ? 1.12 : 1.0;

  const xgbPred = Math.round(base7d * discountBoost * seasonIndex * priceFactor * 1.02);
  const lstmPred = Math.round(base7d * (0.95 + (seasonIndex - 1) * 1.2) * (1 + discount / 140));
  const rfPred = Math.round(base7d * (1 + discount / 130) * priceFactor * 0.98);

  // Hybrid Ensemble (weighted fusion: 0.40 XGBoost + 0.35 LSTM + 0.25 Random Forest)
  const ensemble7d = Math.round(0.40 * xgbPred + 0.35 * lstmPred + 0.25 * rfPred);
  const ensemble30d = Math.round(ensemble7d * (30 / 7) * 0.98);
  const dailyForecast = +(ensemble7d / 7).toFixed(1);

  // Inventory Optimization formulas
  const demandStdDev = +(dailyForecast * 0.22).toFixed(2);
  const safetyStock = Math.ceil(zScore * demandStdDev * Math.sqrt(leadTime));
  const reorderPoint = Math.ceil(dailyForecast * leadTime + safetyStock);
  const optimalStock = Math.ceil(dailyForecast * (leadTime + 14) + safetyStock);
  const reorderQuantity = Math.max(0, optimalStock - currentStock);

  // Risk & Stock Status
  let status = "HEALTHY";
  let statusLabel = "Optimal Stock";
  if (currentStock === 0 || currentStock < safetyStock) {
    status = "CRITICAL";
    statusLabel = "Critical Stockout Risk";
  } else if (currentStock <= reorderPoint) {
    status = "REORDER";
    statusLabel = "Reorder Recommended";
  } else if (currentStock > optimalStock * 1.35) {
    status = "OVERSTOCK";
    statusLabel = "Overstock Warning";
  }

  // SHAP Explainable AI feature contributions (in units of 7-day demand)
  const baseline = Math.round(base7d);
  const shapDiscount = Math.round(base7d * (discountBoost - 1) * 0.85);
  const shapSeason = Math.round(base7d * (seasonIndex - 1) * 0.95);
  const shapPrice = Math.round(base7d * (priceFactor - 1));
  const shapTrend = ensemble7d - (baseline + shapDiscount + shapSeason + shapPrice);

  const shapValues = [
    { feature: "Discount & Promo %", value: shapDiscount, detail: `${discount}% active discount` },
    { feature: "Seasonal / Festival Index", value: shapSeason, detail: `${seasonIndex.toFixed(2)}x demand multiplier` },
    { feature: "Historical Sales Trend", value: shapTrend, detail: `${avgDailySales} units/day baseline` },
    { feature: "Price Elasticity", value: shapPrice, detail: `Unit price ${price.toFixed(2)}` }
  ].sort((a, b) => Math.abs(b.value) - Math.abs(a.value));

  return {
    mode: "simulation",
    productTitle: payload.title || "E-Commerce Product",
    models: {
      xgboost: xgbPred,
      lstm: lstmPred,
      randomForest: rfPred,
      ensemble7d,
      ensemble30d,
      dailyForecast
    },
    inventory: {
      currentStock,
      safetyStock,
      reorderPoint,
      optimalStock,
      reorderQuantity,
      daysOfCover: dailyForecast > 0 ? +(currentStock / dailyForecast).toFixed(1) : 99,
      status,
      statusLabel
    },
    shap: {
      baseline,
      features: shapValues
    }
  };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "GET_FORECAST") {
    chrome.storage.local.get(["settings"], async (res) => {
      const settings = { ...DEFAULT_SETTINGS, ...(res.settings || {}) };
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2500);
        const response = await fetch(settings.apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...message.payload,
            lead_time_days: settings.leadTimeDays,
            service_level_z: settings.serviceLevelZ
          }),
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        sendResponse({ ok: true, data: { ...data, mode: "live_api" } });
      } catch (_err) {
        // Fallback seamlessly to local hybrid simulation
        const simData = computeLocalSimulation(message.payload, settings);
        sendResponse({ ok: true, data: simData });
      }
    });
    return true; // keep channel open for async response
  }

  if (message.type === "SAVE_SETTINGS") {
    chrome.storage.local.set({ settings: message.settings }, () => {
      sendResponse({ ok: true });
    });
    return true;
  }

  if (message.type === "GET_SETTINGS") {
    chrome.storage.local.get(["settings"], (res) => {
      sendResponse({ ok: true, settings: { ...DEFAULT_SETTINGS, ...(res.settings || {}) } });
    });
    return true;
  }
});
