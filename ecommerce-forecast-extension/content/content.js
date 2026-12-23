// SmartStock AI - Content Script
// Extracts product metadata from e-commerce pages and renders an optional
// floating demand & inventory optimization widget.

(function () {
  function extractNumber(text) {
    if (!text) return null;
    const match = text.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : null;
  }

  function extractProductFromDOM() {
    // Title selectors across Amazon, Flipkart, Shopify, and generic pages
    const titleEl =
      document.querySelector("#productTitle") ||
      document.querySelector("span.VU-ZEz") ||
      document.querySelector(".product-single__title") ||
      document.querySelector("h1");
    const title = titleEl ? titleEl.textContent.trim().slice(0, 80) : document.title.slice(0, 80);

    // Price selectors
    const priceEl =
      document.querySelector(".a-price .a-offscreen") ||
      document.querySelector("div.Nx9bqj.CxhGGd") ||
      document.querySelector(".price-item--regular") ||
      document.querySelector("[data-price]");
    const price = extractNumber(priceEl ? priceEl.textContent : "") || 49.99;

    // Discount selectors
    const discountEl =
      document.querySelector(".savingsPercentage") ||
      document.querySelector("div.UkUFwK") ||
      document.querySelector("[data-discount]");
    const discount = extractNumber(discountEl ? discountEl.textContent : "") || 10;

    // Stock heuristic
    const bodyText = document.body ? document.body.innerText.toLowerCase() : "";
    let currentStock = 40;
    const leftMatch = bodyText.match(/only\s+(\d+)\s+left\s+in\s+stock/);
    if (leftMatch) {
      currentStock = parseInt(leftMatch[1], 10);
    } else if (bodyText.includes("out of stock") || bodyText.includes("currently unavailable")) {
      currentStock = 0;
    }

    return {
      title,
      price,
      discount,
      currentStock,
      avgDailySales: 11,
      seasonIndex: 1.15
    };
  }

  // Listen for popup requests
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === "EXTRACT_PRODUCT") {
      sendResponse(extractProductFromDOM());
    }
  });

  function renderOverlay(data) {
    if (document.getElementById("smartstock-ai-widget")) return;

    const inv = data.inventory;
    const m = data.models;
    const topShap = data.shap.features[0];

    const root = document.createElement("div");
    root.id = "smartstock-ai-widget";
    root.className = "ss-widget";

    root.innerHTML = `
      <div class="ss-header" id="ssToggle">
        <div class="ss-title-wrap">
          <span class="ss-dot ${inv.status.toLowerCase()}"></span>
          <strong>SmartStock AI</strong>
        </div>
        <span class="ss-pill ${inv.status.toLowerCase()}">${inv.statusLabel}</span>
      </div>
      <div class="ss-body" id="ssBody">
        <div class="ss-row">
          <span>7-Day Forecast:</span>
          <strong>${m.ensemble7d} units (${m.dailyForecast}/day)</strong>
        </div>
        <div class="ss-row">
          <span>Reorder Point / Qty:</span>
          <strong>${inv.reorderPoint} u / Order ${inv.reorderQuantity} u</strong>
        </div>
        <div class="ss-row">
          <span>Top SHAP Driver:</span>
          <strong>${topShap.feature} (${topShap.value >= 0 ? "+" : ""}${topShap.value} u)</strong>
        </div>
        <button class="ss-close" id="ssCloseBtn" title="Dismiss">Dismiss</button>
      </div>
    `;

    document.body.appendChild(root);

    document.getElementById("ssToggle").addEventListener("click", () => {
      document.getElementById("ssBody").classList.toggle("ss-collapsed");
    });

    document.getElementById("ssCloseBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      root.remove();
    });
  }

  // Check settings and render overlay if enabled
  chrome.runtime.sendMessage({ type: "GET_SETTINGS" }, (res) => {
    if (!res || !res.ok || res.settings.showOverlay === false) return;
    const payload = extractProductFromDOM();
    if (!payload.title) return;

    chrome.runtime.sendMessage({ type: "GET_FORECAST", payload }, (forecastRes) => {
      if (forecastRes && forecastRes.ok) {
        renderOverlay(forecastRes.data);
      }
    });
  });
})();
