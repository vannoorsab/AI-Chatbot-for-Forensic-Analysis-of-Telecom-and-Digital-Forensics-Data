import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from typing import Dict, List, Optional

def calculate_risk_score(cdr_df: pd.DataFrame, tower_df: Optional[pd.DataFrame] = None) -> Dict:
    """Calculates risk score based on call patterns, night activity, and anomalies."""
    if cdr_df.empty:
        return {}

    # Feature 1: Call Frequency
    freq = cdr_df.groupby('calling_number').size().reset_index(name='count')
    
    # Feature 2: Night Activity (11 PM - 5 AM)
    cdr_df['hour'] = cdr_df['timestamp'].dt.hour
    night_calls = cdr_df[(cdr_df['hour'] >= 23) | (cdr_df['hour'] <= 5)].groupby('calling_number').size().reset_index(name='night_count')
    
    # Feature 3: Unique Contacts
    unique_contacts = cdr_df.groupby('calling_number')['called_number'].nunique().reset_index(name='unique_contacts')
    
    # Merge Features
    features = freq.merge(night_calls, on='calling_number', how='left').fillna(0)
    features = features.merge(unique_contacts, on='calling_number', how='left').fillna(0)
    
    # ML Anomaly Detection (Isolation Forest)
    if len(features) > 1:
        clf = IsolationForest(contamination=0.1, random_state=42)
        features['anomaly_score'] = clf.fit_predict(features[['count', 'night_count', 'unique_contacts']])
        # Convert -1 (anomaly) to higher score
        features['anomaly_norm'] = features['anomaly_score'].apply(lambda x: 100 if x == -1 else 0)
    else:
        features['anomaly_norm'] = 0
        
    # Final Risk Score (0-100)
    max_freq = features['count'].max() if not features.empty else 1
    features['score'] = (
        (features['count'] / max_freq * 30) + 
        (features['night_count'].clip(0, 10) / 10 * 30) + 
        (features['unique_contacts'].clip(0, 10) / 10 * 20) + 
        (features['anomaly_norm'] * 0.2)
    )
    
    features['score'] = features['score'].clip(0, 100).round(2)
    
    # Lead Generation logic
    leads = []
    for _, row in features[features['score'] > 70].iterrows():
        leads.append({
            "type": "High Risk Caller",
            "target": row['calling_number'],
            "reason": f"High risk index ({row['score']}) with {int(row['night_count'])} night calls and {int(row['unique_contacts'])} unique contacts.",
            "priority": "High" if row['score'] > 85 else "Medium"
        })
        
    # Interaction summary
    interactions = cdr_df.groupby(['calling_number', 'called_number']).size().reset_index(name='call_count')
    frequent_calls = interactions[interactions['call_count'] > 5].to_dict(orient='records')

    return {
        "risk_scores": features.to_dict(orient='records'),
        "leads": leads,
        "frequent_interactions": frequent_calls,
        "summary": {
            "total_calls": len(cdr_df),
            "unique_callers": len(features),
            "high_risk_count": len(leads)
        }
    }

def get_suspicious_numbers(risk_data: List[Dict], threshold: float = 60.0) -> List[Dict]:
    """Filters results for high-risk suspicious numbers."""
    return [num for num in risk_data if num['score'] >= threshold]
