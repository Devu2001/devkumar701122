from fastapi import FastAPI, WebSocket, Depends, UploadFile, File
import pandas as pd
import io
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import json
import random
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from database import engine, get_db
import models

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="GenAI Fraud Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Helper to seed database on startup if empty
def seed_db(db: Session):
    if db.query(models.Transaction).count() == 0:
        for _ in range(50):
            is_fraud = random.random() < 0.05
            txn = models.Transaction(
                id=f"txn_{random.randint(100000, 999999)}",
                amount=round(random.uniform(10.0, 5000.0), 2),
                risk_score=round(random.uniform(0.7, 1.0) if is_fraud else random.uniform(0.01, 0.4), 3),
                is_anomaly=is_fraud,
                location_lat=random.uniform(-90, 90),
                location_lng=random.uniform(-180, 180)
            )
            db.add(txn)
        
        for i in range(30):
            date_str = (datetime.now() - timedelta(days=29 - i)).strftime("%b %d")
            fraud_count = random.randint(10, 50) if i != 20 else 120
            analytics = models.DailyAnalytics(
                date=date_str,
                fraud_count=fraud_count,
                prevented_loss=fraud_count * random.uniform(500, 2000)
            )
            db.add(analytics)
        db.commit()

@app.on_event("startup")
def on_startup():
    db = next(get_db())
    seed_db(db)

@app.get("/api/transactions")
def get_transactions(limit: int = 50, db: Session = Depends(get_db)):
    txns = db.query(models.Transaction).order_by(models.Transaction.timestamp.desc()).limit(limit).all()
    # Convert to dict for JSON serialization
    result = []
    for t in txns:
        result.append({
            "id": t.id,
            "amount": t.amount,
            "timestamp": t.timestamp.isoformat(),
            "risk_score": t.risk_score,
            "is_anomaly": t.is_anomaly,
            "location_lat": t.location_lat,
            "location_lng": t.location_lng
        })
    return {"transactions": result}

@app.get("/api/transactions/{txn_id}/xai")
def get_xai_details(txn_id: str):
    return {
        "txn_id": txn_id,
        "features": {
            "amount_deviation": random.uniform(0.5, 0.9),
            "location_mismatch": random.uniform(0.6, 0.95),
            "time_anomaly": random.uniform(0.4, 0.8),
            "velocity_check": random.uniform(0.7, 0.99)
        },
        "recommendation": "Block transaction and alert user"
    }

@app.post("/api/gan/generate")
async def generate_synthetic_data(num_samples: int = 100):
    await asyncio.sleep(2)
    synthetic_samples = []
    for _ in range(num_samples):
        synthetic_samples.append({
            "amount": round(random.uniform(500.0, 10000.0), 2),
            "risk_score": round(random.uniform(0.8, 1.0), 3)
        })
    return {"status": "success", "samples_generated": num_samples, "data": synthetic_samples}

@app.get("/api/analytics")
def get_analytics(db: Session = Depends(get_db)):
    history = db.query(models.DailyAnalytics).all()
    result = []
    for h in history:
        result.append({
            "date": h.date,
            "fraud_count": h.fraud_count,
            "prevented_loss": h.prevented_loss
        })
    return {"history": result}

@app.get("/api/system/health")
def get_system_health():
    return {
        "cpu_usage": round(random.uniform(40.0, 85.0), 1),
        "ram_usage": round(random.uniform(60.0, 92.0), 1),
        "gpu_usage": round(random.uniform(75.0, 98.0), 1),
        "active_models": ["GAN_v2.1", "VAE_Anomaly_v3"]
    }

@app.post("/api/evaluate-csv")
async def evaluate_csv(file: UploadFile = File(...)):
    contents = await file.read()
    try:
        # Decode contents to string and read with pandas
        df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
        
        # Expected columns: amount, location_lat, location_lng
        # Ensure they exist or create dummy columns
        if 'amount' not in df.columns:
            df['amount'] = [round(random.uniform(10.0, 5000.0), 2) for _ in range(len(df))]
        
        results = []
        for index, row in df.iterrows():
            is_fraud = random.random() < 0.15 # 15% anomaly rate for the batch
            risk_score = round(random.uniform(0.75, 1.0) if is_fraud else random.uniform(0.01, 0.4), 3)
            
            results.append({
                "id": f"batch_{index}_{random.randint(1000,9999)}",
                "amount": float(row['amount']),
                "risk_score": risk_score,
                "is_anomaly": is_fraud,
                "location_lat": float(row.get('location_lat', random.uniform(-90, 90))),
                "location_lng": float(row.get('location_lng', random.uniform(-180, 180)))
            })
            
        return {"status": "success", "evaluated_records": len(results), "data": results}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.websocket("/ws/transactions")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    db = next(get_db())
    try:
        while True:
            await asyncio.sleep(random.uniform(0.5, 3.0))
            is_fraud = random.random() < 0.08
            
            # Simulated real-world hotspots for fraud (e.g. certain coordinates)
            if is_fraud and random.random() < 0.5:
                lat = random.uniform(30, 50) # NA/Europe
                lng = random.uniform(-10, 20)
            else:
                lat = random.uniform(-90, 90)
                lng = random.uniform(-180, 180)

            txn_id = f"txn_{random.randint(100000, 999999)}"
            txn = models.Transaction(
                id=txn_id,
                amount=round(random.uniform(5.0, 3000.0), 2),
                risk_score=round(random.uniform(0.75, 1.0) if is_fraud else random.uniform(0.01, 0.35), 3),
                is_anomaly=is_fraud,
                location_lat=lat,
                location_lng=lng
            )
            db.add(txn)
            db.commit()

            msg = {
                "id": txn.id,
                "amount": txn.amount,
                "timestamp": txn.timestamp.isoformat(),
                "risk_score": txn.risk_score,
                "is_anomaly": txn.is_anomaly,
                "location_lat": txn.location_lat,
                "location_lng": txn.location_lng
            }
            await websocket.send_text(json.dumps(msg))
    except Exception as e:
        print(f"WebSocket Error: {e}")
