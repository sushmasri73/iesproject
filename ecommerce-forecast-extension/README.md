# SmartStock AI — Chrome Extension

Browser extension for **An Explainable Hybrid Machine Learning-Based Framework for Demand Forecasting and Smart Inventory Optimization in E-Commerce Platforms** (XGBoost + LSTM + Random Forest + SHAP).

## Features
- **Product Auto-Detection**: Extracts product title, price, discount %, and stock cues from e-commerce pages (Amazon, Flipkart, Shopify, or `localhost` demo pages), with manual editing inside the popup.
- **Hybrid ML Forecast**: Displays 7-day and 30-day demand predictions along with individual **XGBoost (40%)**, **LSTM (35%)**, and **Random Forest (25%)** breakdowns.
- **Smart Inventory Optimization**: Calculates **Safety Stock**, **Reorder Point (ROP)**, **Optimal Stock Level**, **Reorder Quantity**, and stockout/overstock risk alerts.
- **SHAP Explainable AI Tab**: Visualizes positive/negative SHAP feature contributions and provides a plain-English summary for inventory managers.
- **Dual Mode**: Works out-of-the-box in **Simulation Mode**, and automatically switches to **Live ML API Mode** when `api_server.py` (or your own backend) is running on `http://localhost:8000/predict`.

## How to Load in Google Chrome
1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked**.
4. Select the `ecommerce-forecast-extension` folder.
5. Pin **SmartStock AI** to your toolbar and click it on any tab (or visit a product page to see the floating overlay).

## Optional: Connect Live Python Backend
```bash
pip install fastapi uvicorn pydantic
uvicorn api_server:app --reload --port 8000
```
Once running, the extension badge automatically switches from **Simulation** to **Live ML API**.
