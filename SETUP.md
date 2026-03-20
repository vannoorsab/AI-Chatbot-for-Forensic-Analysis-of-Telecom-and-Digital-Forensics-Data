# AI Case Management System - Setup Guide

## Overview

This is a comprehensive AI-powered case management system for law enforcement with:
- **Frontend**: Next.js 16 with React, supporting English, Hindi, and Telugu
- **Backend**: Python FastAPI for AI analysis and data processing
- **Database**: Supabase PostgreSQL for persistent storage
- **Features**: Case management, evidence tracking, AI analysis, pattern detection, chatbot, and analytics

## Prerequisites

- Node.js 18+ and npm/pnpm
- Python 3.9+
- Supabase account (database setup already completed)
- Environment variables configured

## Supabase Setup (Already Configured)

The database schema has been automatically created with the following tables:
- `cases` - Case records
- `evidence` - Physical and digital evidence
- `alerts` - AI-generated alerts and insights
- `case_patterns` - Detected patterns across cases
- `chat_history` - Chatbot conversation logs

Sample data has been seeded for testing and development.

## Frontend Setup

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Environment Variables
The Supabase environment variables are already configured. No additional setup needed.

### 3. Run Development Server
```bash
pnpm dev
```

The frontend will start at `http://localhost:3000`

### 4. Multi-Language Support
The system automatically supports:
- English: `/en/*`
- Hindi: `/hi/*`
- Telugu: `/te/*`

Language switcher is available in the sidebar.

## Backend Setup

### 1. Install Python Dependencies
```bash
cd backend
pip install -r requirements.txt
```

Or use uv (recommended):
```bash
cd backend
uv venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
uv pip install -r requirements.txt
```

### 2. Environment Variables
Create a `.env` file in the `backend` directory:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Run Backend Server
```bash
python main.py
```

The backend will start at `http://localhost:8000`

API documentation available at `http://localhost:8000/docs`

### 4. Connect Frontend to Backend

In the frontend, create a `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Or set the environment variable in your deployment platform.

## API Endpoints

### Cases
- `GET /api/cases` - Get all cases
- `POST /api/cases` - Create new case
- `GET /api/cases/{case_id}` - Get specific case
- `POST /api/cases/{case_id}/analyze` - Analyze case with AI

### Evidence
- `GET /api/evidence` - Get all evidence
- `POST /api/evidence` - Add evidence
- `POST /api/evidence/{evidence_id}/process` - Process evidence

### Alerts
- `GET /api/alerts` - Get all alerts
- `POST /api/alerts` - Create alert

### Patterns
- `GET /api/patterns/detect` - Detect patterns across cases

### Chat
- `POST /api/chat` - Send message to AI chatbot

### Analytics
- `GET /api/analytics/summary` - Get system analytics

## Features

### Dashboard
- Real-time case statistics
- Case trends and distribution
- Priority and status overview

### Cases Management
- Create and track cases
- Assign officers
- Filter by status, priority, or type
- View case details

### Evidence Tracking
- Log physical and digital evidence
- Track chain of custody
- AI-based evidence analysis
- Status monitoring

### Alerts System
- AI-generated pattern alerts
- Critical insights
- Resolved case tracking
- Severity levels

### AI Chatbot
- Ask questions about cases
- Get pattern analysis
- Receive recommendations
- Natural language interface

### Analytics & Reports
- Case statistics and trends
- Distribution by type and status
- Resolution time analysis
- Officer performance metrics
- Detected pattern dashboard

## Deployment

### Frontend Deployment (Vercel)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_API_URL` (backend URL)
4. Deploy

### Backend Deployment Options

#### Option 1: Vercel Functions (Recommended)
Backend code can run as serverless functions. However, for a full FastAPI app, use:

#### Option 2: Railway.app
1. Create account on [Railway.app](https://railway.app)
2. Connect GitHub repository
3. Add environment variables
4. Deploy

#### Option 3: Fly.io
1. Install flyctl
2. Run `fly launch` in backend directory
3. Configure app.toml
4. Deploy with `fly deploy`

#### Option 4: Render
1. Create account on [Render](https://render.com)
2. New > Web Service
3. Connect GitHub and select repository
4. Set build and start commands:
   - Build: `pip install -r requirements.txt`
   - Start: `uvicorn main:app --host 0.0.0.0 --port 8000`
5. Deploy

## Testing

### Frontend Testing
Visit `http://localhost:3000/en` and navigate through:
- Dashboard
- Cases
- Evidence
- Alerts
- Chat
- Analytics

### Backend Testing
API tests available at `http://localhost:8000/docs` (Swagger UI)

Test the API:
```bash
# Get all cases
curl http://localhost:8000/api/cases

# Create a case
curl -X POST http://localhost:8000/api/cases \
  -H "Content-Type: application/json" \
  -d '{"case_id":"TEST-001","title":"Test Case","status":"open"}'
```

## Architecture

```
┌─────────────────────────────────────────────────┐
│           Next.js Frontend (Vercel)             │
│  - Dashboard, Cases, Evidence, Alerts, Chat     │
│  - Multi-language (EN, HI, TE)                  │
│  - Real-time updates with SWR                   │
└──────────────────┬──────────────────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
┌───────▼────────────┐  ┌─────▼──────────────┐
│  Python FastAPI    │  │  Supabase          │
│  Backend (Railway) │  │  PostgreSQL        │
│  - CRUD operations │  │  - Cases           │
│  - AI Analysis     │  │  - Evidence        │
│  - Pattern Detect  │  │  - Alerts          │
│  - Chatbot         │  │  - Patterns        │
│  - Analytics       │  │  - Chat History    │
└────────────────────┘  └────────────────────┘
```

## Troubleshooting

### Backend Connection Issues
1. Verify `NEXT_PUBLIC_API_URL` is set correctly
2. Ensure backend server is running
3. Check CORS settings in FastAPI app
4. Browser console may show API errors

### Database Connection Issues
1. Verify Supabase credentials in `.env`
2. Check database tables exist: `SELECT * FROM cases;`
3. Ensure row-level security is configured if needed

### Language Not Switching
1. Clear browser cache
2. Verify language files in `/messages` directory
3. Check middleware configuration

## AI Features

### Mock AI Responses
All AI features use mock responses (no external API calls):
- Case analysis provides recommendations
- Evidence processing simulates forensic analysis
- Pattern detection identifies case relationships
- Chatbot provides helpful insights

### Pattern Detection
Automatically identifies:
- Vehicle theft rings
- Organized crime networks
- Fraud patterns
- Geographic crime clusters

## Performance Optimization

### Frontend
- Next.js App Router for efficient routing
- Image optimization
- Code splitting
- CSS-in-JS with Tailwind CSS

### Backend
- Async request handling with FastAPI
- Database query optimization
- Connection pooling
- Response caching

## Security Considerations

For production deployment:
1. Set `CORS_ORIGINS` to specific frontend domain
2. Implement JWT authentication if needed
3. Use Supabase Row Level Security (RLS)
4. Enable HTTPS only
5. Implement rate limiting
6. Validate all inputs
7. Store sensitive data in environment variables

## Support

For issues or questions:
1. Check this documentation
2. Review code comments
3. Check API documentation at `/docs`
4. Review Supabase documentation
5. Check Next.js documentation

## License

This project is provided as-is for law enforcement case management.
