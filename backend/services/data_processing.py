import pandas as pd
import numpy as np
import datetime
from typing import Optional

def normalize_phone_number(number: str) -> str:
    """Basic normalization: remove non-digits, handle country code."""
    if not isinstance(number, str):
        number = str(number)
    digits = "".join(filter(str.isdigit, number))
    if len(digits) == 10:
        return f"+91{digits}" # Default to India as per user requirements (Hindi/Telugu)
    if len(digits) == 12 and digits.startswith("91"):
        return f"+{digits}"
    return digits

def clean_cdr_data(df: pd.DataFrame) -> pd.DataFrame:
    """Cleaning CDR data."""
    # Normalize column names to lowercase
    df.columns = [c.lower().replace(" ", "_").replace("-", "_") for c in df.columns]
    
    # Required columns (standardized)
    # Expected: calling_number, called_number, timestamp, duration, tower_id
    
    # Normalize phone numbers
    if 'calling_number' in df.columns:
        df['calling_number'] = df['calling_number'].apply(normalize_phone_number)
    if 'called_number' in df.columns:
        df['called_number'] = df['called_number'].apply(normalize_phone_number)
        
    # Convert timestamps
    if 'timestamp' in df.columns:
        df['timestamp'] = pd.to_datetime(df['timestamp'], errors='coerce')
        
    # Remove duplicates
    df = df.drop_duplicates()
    
    return df

def clean_tower_dump(df: pd.DataFrame) -> pd.DataFrame:
    """Cleaning Tower Dump data."""
    df.columns = [c.lower().replace(" ", "_").replace("-", "_") for c in df.columns]
    
    if 'timestamp' in df.columns:
        df['timestamp'] = pd.to_datetime(df['timestamp'], errors='coerce')
    
    if 'phone_number' in df.columns:
        df['phone_number'] = df['phone_number'].apply(normalize_phone_number)
        
    return df.drop_duplicates()
