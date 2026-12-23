"""Optional FastAPI bridge connecting your Python Hybrid ML models (XGBoost, LSTM, Random Forest + SHAP)
to the SmartStock AI Chrome Extension.

Run with:
    pip install fastapi uvicorn pydantic
    uvicorn api_server:app --reload --port 8000
"""

from math import ceil, sqrt
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="SmartStock AI - Hybrid ML Forecast API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ForecastRequest(BaseModel):
    title: str = "E-Commerce Product"
    price: float = 49.99
    discount: float = 10.0
    currentStock: int = 45
    avgDailySales: float = 12.0
    seasonIndex: float = 1.15
    lead_time_days: int = 5
    service_level_z: float = 1.65


@app.post("/predict")
def predict_demand(req: ForecastRequest):
    """Replace the model formulas below with your trained XGBoost, LSTM, Random Forest,
    and SHAP explainer calls when integrating your saved model artifacts.
    """
    base_7d = max(1.0, req.avgDailySales) * 7.0
    discount_boost = 1.0 + (req.discount / 100.0) * 0.85
    price_factor = 0.92 if req.price > 100 else (1.12 if req.price < 30 else 1.0)

    xgb_pred = round(base_7d * discount_boost * req.seasonIndex * price_factor * 1.02)
    lstm_pred = round(base_7d * (0.95 + (req.seasonIndex - 1.0) * 1.2) * (1.0 + req.discount / 140.0))
    rf_pred = round(base_7d * (1.0 + req.discount / 130.0) * price_factor * 0.98)

    ensemble_7d = round(0.40 * xgb_pred + 0.35 * lstm_pred + 0.25 * rf_pred)
    ensemble_30d = round(ensemble_7d * (30.0 / 7.0) * 0.98)
    daily_forecast = round(ensemble_7d / 7.0, 1)

    demand_std_dev = daily_forecast * 0.22
    safety_stock = ceil(req.service_level_z * demand_std_dev * sqrt(req.lead_time_days))
    reorder_point = ceil(daily_forecast * req.lead_time_days + safety_stock)
    optimal_stock = ceil(daily_forecast * (req.lead_time_days + 14) + safety_stock)
    reorder_qty = max(0, optimal_stock - req.currentStock)

    if req.currentStock == 0 or req.currentStock < safety_stock:
        status, status_label = "CRITICAL", "Critical Stockout Risk"
    elif req.currentStock <= reorder_point:
        status, status_label = "REORDER", "Reorder Recommended"
    elif req.currentStock > optimal_stock * 1.35:
        status, status_label = "OVERSTOCK", "Overstock Warning"
    else:
        status, status_label = "HEALTHY", "Optimal Stock"

    baseline = round(base_7d)
    shap_discount = round(base_7d * (discount_boost - 1.0) * 0.85)
    shap_season = round(base_7d * (req.seasonIndex - 1.0) * 0.95)
    shap_price = round(base_7d * (price_factor - 1.0))
    shap_trend = ensemble_7d - (baseline + shap_discount + shap_season + shap_price)

    shap_features = sorted(
        [
            {"feature": "Discount & Promo %", "value": shap_discount, "detail": f"{req.discount}% active discount"},
            {"feature": "Seasonal / Festival Index", "value": shap_season, "detail": f"{req.seasonIndex:.2f}x demand multiplier"},
            {"feature": "Historical Sales Trend", "value": shap_trend, "detail": f"{req.avgDailySales} units/day baseline"},
            {"feature": "Price Elasticity", "value": shap_price, "detail": f"Unit price {req.price:.2f}"},
        ],
        key=lambda x: abs(x["value"]),
        reverse=True,
    )

    return {
        "productTitle": req.title,
        "models": {
            "xgboost": xgb_pred,
            "lstm": lstm_pred,
            "randomForest": rf_pred,
            "ensemble7d": ensemble_7d,
            "ensemble30d": ensemble_30d,
            "dailyForecast": daily_forecast,
        },
        "inventory": {
            "currentStock": req.currentStock,
            "safetyStock": safety_stock,
            "reorderPoint": reorder_point,
            "optimalStock": optimal_stock,
            "reorderQuantity": reorder_qty,
            "daysOfCover": round(req.currentStock / daily_forecast, 1) if daily_forecast > 0 else 99.0,
            "status": status,
            "statusLabel": status_label,
        },
        "shap": {
            "baseline": baseline,
            "features": shap_features,
        },
    }
