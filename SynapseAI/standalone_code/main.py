from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
import random
from datetime import datetime, timedelta
from typing import List, Optional

app = FastAPI(title="AI-Driven Cyber & Transaction Correlation API")

# Define Data Models
class ThreatLog(BaseModel):
    id: str
    timestamp: str
    username: str
    sourceIp: str
    location: str
    ipDistance: float
    payloadSize: float
    encrypted: bool
    amount: float
    failedLogins: int
    anomalyScore: Optional[float] = None
    isAnomaly: Optional[bool] = None
    isQuantumHndl: Optional[bool] = None
    threatType: Optional[str] = None
    explanation: Optional[str] = None

# Synthetic data templates
USERNAMES = ["admin", "j.smith", "m.rossi", "a.patel", "dev_ops_1", "backup_agent", "root"]
LOCATIONS = ["New York, USA", "London, UK", "Tokyo, Japan", "Frankfurt, Germany", "Singapore"]
IPS = ["192.168.1.45", "10.0.4.12", "172.16.55.4", "109.24.115.3", "203.0.113.195"]

@app.get("/generate-data", response_model=List[ThreatLog])
def generate_data():
    """Generates 50 rows of synthetic cyber/financial transaction correlation logs."""
    data = []
    base_time = datetime.utcnow()
    
    for i in range(50):
        timestamp = (base_time - timedelta(minutes=i * 15)).isoformat() + "Z"
        
        # Default normal parameters
        ip_distance = float(np.random.uniform(10, 150))
        payload_size = float(np.random.uniform(0.1, 40))
        encrypted = random.choice([True, False])
        amount = float(np.random.uniform(5, 1200))
        failed_logins = 1 if random.random() > 0.85 else 0
        username = random.choice(USERNAMES)
        location = random.choice(LOCATIONS)
        source_ip = random.choice(IPS)
        
        # Inject synthetic anomalies
        if i in [4, 18, 35]: # Quantum Exfiltration
            ip_distance = float(np.random.uniform(7500, 12000))
            payload_size = float(np.random.uniform(120, 480))
            encrypted = True
            username = "backup_agent"
            location = "Unknown Tor Proxy Node"
        elif i in [12, 29, 44]: # Credit Fraud Account Takeover
            ip_distance = float(np.random.uniform(2000, 6000))
            amount = float(np.random.uniform(15000, 49500))
            failed_logins = random.randint(5, 10)
            username = "admin"
            
        data.append(ThreatLog(
            id=f"EVT-{1000 + i}",
            timestamp=timestamp,
            username=username,
            sourceIp=source_ip,
            location=location,
            ipDistance=round(ip_distance, 2),
            payloadSize=round(payload_size, 2),
            encrypted=encrypted,
            amount=round(amount, 2),
            failedLogins=failed_logins
        ))
    return data

@app.post("/analyze", response_model=List[ThreatLog])
def analyze(logs: List[ThreatLog]):
    """Applies IsolationForest and rule-based Quantum HNDL heuristics to log streams."""
    if not logs:
        raise HTTPException(status_code=400, detail="Log array cannot be empty")
        
    # Convert list of pydantic models to pandas DataFrame for sklearn processing
    raw_data = [log.dict() for log in logs]
    df = pd.DataFrame(raw_data)
    
    # Select features for anomaly detection
    features = ['ipDistance', 'payloadSize', 'amount', 'failedLogins']
    X = df[features].values
    
    # Fit Isolation Forest
    clf = IsolationForest(n_estimators=100, contamination=0.12, random_state=42)
    clf.fit(X)
    
    # Calculate anomaly scores (Isolation forest returns -1 for anomalies, 1 for normal)
    # We invert and map to a standard 0 to 1 confidence boundary
    raw_scores = clf.decision_function(X)
    normalized_scores = 1 / (1 + np.exp(-raw_scores * 5)) # sigmoid scale mapping
    predictions = clf.predict(X)
    
    analyzed_logs = []
    for idx, log in enumerate(logs):
        score = float(normalized_scores[idx])
        is_anomaly = predictions[idx] == -1
        
        # Evaluate heuristics & quantum risks
        threat_type = "None"
        is_quantum_hndl = False
        explanation = ""
        
        if is_anomaly:
            if log.payloadSize > 100 and log.encrypted:
                is_quantum_hndl = True
                threat_type = "Quantum HNDL Threat"
                explanation = (
                    f"Quantum Threat: Host exfiltrated a massive {log.payloadSize}MB encrypted payload "
                    f"to atypical geographic location ({log.location}) at {log.ipDistance} km distance. "
                    f"Profile indicates high risk of Harvest-Now-Decrypt-Later (HNDL). Quarantine recommended."
                )
            elif log.failedLogins >= 3 or log.amount > 12000:
                threat_type = "Transaction Anomaly"
                explanation = (
                    f"Financial Threat: User account takeover indicated. An out-of-profile transfer "
                    f"amounting to ${log.amount} was submitted from {log.location} after {log.failedLogins} "
                    f"failed logins. Freeze asset ledger immediately."
                )
            else:
                threat_type = "Standard Cyber Threat"
                explanation = (
                    f"Cyber Threat: Highly elevated geographic deviation ({log.ipDistance} km) "
                    f"coupled with abnormal connection payload bounds. Verify host credentials."
                )
                
        log.anomalyScore = round(score, 4)
        log.isAnomaly = is_anomaly
        log.isQuantumHndl = is_quantum_hndl
        log.threatType = threat_type
        log.explanation = explanation
        
        analyzed_logs.append(log)
        
    return analyzed_logs

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
