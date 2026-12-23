// SmartStock AI - Popup Controller

const els = {
  tabs: document.querySelectorAll(".tab"),
  panels: document.querySelectorAll(".tab-panel"),
  modeBadge: document.getElementById("modeBadge"),
  productTitle: document.getElementById("productTitle"),
  inputPrice: document.getElementById("inputPrice"),
  inputDiscount: document.getElementById("inputDiscount"),
  inputStock: document.getElementById("inputStock"),
  inputDailySales: document.getElementById("inputDailySales"),
  refreshBtn: document.getElementById("refreshBtn"),

  valEnsemble7d: document.getElementById("valEnsemble7d"),
  valDailyForecast: document.getElementById("valDailyForecast"),
  valEnsemble30d: document.getElementById("valEnsemble30d"),
  valDaysCover: document.getElementById("valDaysCover"),

  barXgb: document.getElementById("barXgb"),
  barLstm: document.getElementById("barLstm"),
  barRf: document.getElementById("barRf"),
  valXgb: document.getElementById("valXgb"),
  valLstm: document.getElementById("valLstm"),
  valRf: document.getElementById("valRf"),

  stockStatusPill: document.getElementById("stockStatusPill"),
  valSafetyStock: document.getElementById("valSafetyStock"),
  valReorderPoint: document.getElementById("valReorderPoint"),
  valOptimalStock: document.getElementById("valOptimalStock"),
  valReorderQty: document.getElementById("valReorderQty"),

  shapBaseline: document.getElementById("shapBaseline"),
  shapList: document.getElementById("shapList"),
  shapNarrative: document.getElementById("shapNarrative"),

  setApiUrl: document.getElementById("setApiUrl"),
  setStreamlitUrl: document.getElementById("setStreamlitUrl"),
  setLeadTime: document.getElementById("setLeadTime"),
  setServiceLevel: document.getElementById("setServiceLevel"),
  setShowOverlay: document.getElementById("setShowOverlay"),
  saveSettingsBtn: document.getElementById("saveSettingsBtn"),
  openStreamlitBtn: document.getElementById("openStreamlitBtn"),
  saveToast: document.getElementById("saveToast")
};

// Tab switching
els.tabs.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.tab;
    els.tabs.forEach((t) => t.classList.toggle("active", t === btn));
    els.panels.forEach((p) => p.classList.toggle("active", p.id === `tab-${target}`));
  });
});

function getPayload() {
  return {
    title: els.productTitle.value.trim() || "E-Commerce Product",
    price: parseFloat(els.inputPrice.value) || 49.99,
    discount: parseFloat(els.inputDiscount.value) || 0,
    currentStock: parseInt(els.inputStock.value, 10) || 0,
    avgDailySales: parseFloat(els.inputDailySales.value) || 10,
    seasonIndex: 1.15
  };
}

function renderForecast(data) {
  // Mode badge
  if (data.mode === "live_api") {
    els.modeBadge.textContent = "Live ML API";
    els.modeBadge.className = "badge badge-live";
  } else {
    els.modeBadge.textContent = "Simulation";
    els.modeBadge.className = "badge badge-sim";
  }

  const m = data.models;
  const inv = data.inventory;

  els.valEnsemble7d.textContent = `${m.ensemble7d} units`;
  els.valDailyForecast.textContent = `${m.dailyForecast} units/day`;
  els.valEnsemble30d.textContent = `${m.ensemble30d} units`;
  els.valDaysCover.textContent = `${inv.daysOfCover} days cover`;

  // Model bars scaled against max prediction
  const maxVal = Math.max(m.xgboost, m.lstm, m.randomForest, 1);
  els.barXgb.style.width = `${Math.round((m.xgboost / maxVal) * 100)}%`;
  els.barLstm.style.width = `${Math.round((m.lstm / maxVal) * 100)}%`;
  els.barRf.style.width = `${Math.round((m.randomForest / maxVal) * 100)}%`;

  els.valXgb.textContent = m.xgboost;
  els.valLstm.textContent = m.lstm;
  els.valRf.textContent = m.randomForest;

  // Inventory metrics
  els.valSafetyStock.textContent = `${inv.safetyStock} u`;
  els.valReorderPoint.textContent = `${inv.reorderPoint} u`;
  els.valOptimalStock.textContent = `${inv.optimalStock} u`;
  els.valReorderQty.textContent = `${inv.reorderQuantity} u`;

  els.stockStatusPill.textContent = inv.statusLabel;
  els.stockStatusPill.className = `status-pill ${inv.status.toLowerCase()}`;

  // SHAP Explainability
  els.shapBaseline.textContent = data.shap.baseline;
  els.shapList.innerHTML = "";

  const maxAbs = Math.max(...data.shap.features.map((f) => Math.abs(f.value)), 1);
  data.shap.features.forEach((f) => {
    const isPos = f.value >= 0;
    const widthPct = Math.max(4, Math.round((Math.abs(f.value) / maxAbs) * 100));
    const row = document.createElement("div");
    row.className = "shap-row";
    row.innerHTML = `
      <div class="shap-top">
        <span><strong>${f.feature}</strong> · <span class="hint">${f.detail}</span></span>
        <span class="shap-val ${isPos ? "pos" : "neg"}">${isPos ? "+" : ""}${f.value} u</span>
      </div>
      <div class="shap-bar-wrap">
        <div class="shap-bar ${isPos ? "pos" : "neg"}" style="width: ${widthPct}%"></div>
      </div>
    `;
    els.shapList.appendChild(row);
  });

  const topFeature = data.shap.features[0];
  const actionNote =
    inv.reorderQuantity > 0
      ? `Recommended action: place a reorder of ${inv.reorderQuantity} units before stock drops below ${inv.reorderPoint} units.`
      : `Current stock (${inv.currentStock} units) is sufficient for the upcoming demand cycle.`;

  els.shapNarrative.textContent =
    `The Hybrid Ensemble (XGBoost + LSTM + Random Forest) forecasts ${m.ensemble7d} units over the next 7 days. ` +
    `The strongest driver is "${topFeature.feature}" (${topFeature.value >= 0 ? "+" : ""}${topFeature.value} units). ` +
    actionNote;
}

function requestForecast() {
  chrome.runtime.sendMessage(
    { type: "GET_FORECAST", payload: getPayload() },
    (res) => {
      if (res && res.ok) {
        renderForecast(res.data);
      }
    }
  );
}

// Load settings
function loadSettings() {
  chrome.runtime.sendMessage({ type: "GET_SETTINGS" }, (res) => {
    if (res && res.ok) {
      const s = res.settings;
      els.setApiUrl.value = s.apiUrl || "http://localhost:8000/predict";
      els.setStreamlitUrl.value = s.streamlitUrl || "http://localhost:8501";
      els.setLeadTime.value = s.leadTimeDays || 5;
      els.setServiceLevel.value = String(s.serviceLevelZ || 1.65);
      els.setShowOverlay.checked = s.showOverlay !== false;
    }
  });
}

els.saveSettingsBtn.addEventListener("click", () => {
  const settings = {
    apiUrl: els.setApiUrl.value.trim() || "http://localhost:8000/predict",
    streamlitUrl: els.setStreamlitUrl.value.trim() || "http://localhost:8501",
    leadTimeDays: parseInt(els.setLeadTime.value, 10) || 5,
    serviceLevelZ: parseFloat(els.setServiceLevel.value) || 1.65,
    showOverlay: els.setShowOverlay.checked
  };
  chrome.runtime.sendMessage({ type: "SAVE_SETTINGS", settings }, () => {
    els.saveToast.classList.remove("hidden");
    setTimeout(() => els.saveToast.classList.add("hidden"), 1800);
    requestForecast();
  });
});

els.openStreamlitBtn.addEventListener("click", () => {
  const url = els.setStreamlitUrl.value.trim() || "http://localhost:8501";
  chrome.tabs.create({ url });
});

// Recalculate on input changes
[els.productTitle, els.inputPrice, els.inputDiscount, els.inputStock, els.inputDailySales].forEach((input) => {
  input.addEventListener("change", requestForecast);
});
els.refreshBtn.addEventListener("click", requestForecast);

// Try extracting product info from the active tab
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const activeTab = tabs[0];
  if (activeTab && activeTab.id) {
    chrome.tabs.sendMessage(activeTab.id, { type: "EXTRACT_PRODUCT" }, (product) => {
      if (!chrome.runtime.lastError && product && product.title) {
        els.productTitle.value = product.title;
        if (product.price) els.inputPrice.value = product.price;
        if (product.discount !== undefined) els.inputDiscount.value = product.discount;
        if (product.currentStock !== undefined) els.inputStock.value = product.currentStock;
      }
      requestForecast();
    });
  } else {
    requestForecast();
  }
});

loadSettings();
