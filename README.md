# AI-Powered Case Management & Crime Intelligence System

A full-stack application for police departments to manage cases and analyze forensic telecom data with AI-driven insights.

## Features
- **Case Management**: CRUD operations for cases and officers.
- **Data Analysis**: Automatic cleaning and anomaly detection (ML-based) for CDR data.
- **Network Intelligence**: Interactive suspect correlation graphs and centrality metrics.
- **AI Assistant**: Case-aware chatbot supporting English, Hindi, and Telugu.
- **Reporting**: Professional PDF intelligence reports.

## Tech Stack
- **Backend**: FastAPI, SQLAlchemy (SQLite), Scikit-Learn, NetworkX.
- **Frontend**: Streamlit, Plotly, Custom CSS (Dark Mode).
- **AI**: OpenAI GPT models.

## Setup Instructions

### 1. Prerequisites
- Python 3.9+
- OpenAI API Key (optional for full chat features)

### 2. Installation
```powershell
# Clone or enter directory
# Install dependencies
pip install -r requirements.txt
```

### 3. Generate Sample Data
```powershell
python generate_sample.py
```

### 4. Run the Backend
```powershell
# In one terminal
uvicorn backend.main:app --reload
```

### 5. Run the Frontend
```powershell
# In another terminal
streamlit run frontend/app.py
```

## Usage Flow
1. **Create Case**: Go to 'Settings' and create a new case.
2. **Add Officers**: Go to 'Officers' and add personnel.
3. **Upload Data**: Go to 'Data Upload' and upload `data/sample_cdr.csv`.
4. **Dashboard**: View overall statistics and top suspicious numbers.
5. **Network**: Interact with the correlation graph.
6. **AI Assistant**: Ask questions about the case in your preferred language.
7. **Report**: Download the PDF report from the sidebar.

---
*Built for Modern Law Enforcement.*
