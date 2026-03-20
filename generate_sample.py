import pandas as pd
import numpy as np
import datetime
import random
import os

def generate_sample_data(num_records=1000):
    phones = [f"+919876543{i:03d}" for i in range(20)]
    suspects = [phones[0], phones[5], phones[12]]
    
    records = []
    start_date = datetime.datetime(2026, 3, 1)
    
    for _ in range(num_records):
        caller = random.choice(phones)
        called = random.choice(phones)
        if caller == called: continue
        
        # Increase frequency for suspects
        if random.random() < 0.3:
            caller = random.choice(suspects)
            
        # Night activity for suspects
        if caller in suspects and random.random() < 0.4:
            hour = random.choice([23, 0, 1, 2, 3, 4])
        else:
            hour = random.randint(0, 23)
            
        timestamp = start_date + datetime.timedelta(days=random.randint(0, 15), hours=hour, minutes=random.randint(0, 59))
        duration = random.randint(10, 3600)
        tower_id = f"TWR-{random.randint(100, 150)}"
        
        records.append({
            "calling_number": caller,
            "called_number": called,
            "timestamp": timestamp,
            "duration": duration,
            "tower_id": tower_id
        })
        
    df = pd.DataFrame(records)
    df.to_csv("data/sample_cdr.csv", index=False)
    print("Generated data/sample_cdr.csv")

if __name__ == "__main__":
    if not os.path.exists("data"):
        os.makedirs("data")
    generate_sample_data()
