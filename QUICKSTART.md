# Quick Start Guide

Get the AI Case Management System running in minutes!

## 1. Frontend (5 minutes)

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev
```

Visit `http://localhost:3000/en` - you'll see the dashboard with sample data!

## 2. Backend (5 minutes) - Optional

Backend is optional for the demo since the frontend includes mock data. But to run it:

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Run the backend
python main.py
```

Backend API: `http://localhost:8000`
Interactive API docs: `http://localhost:8000/docs`

## 3. Explore the System

### Dashboard (`/en`)
- See case statistics
- View trends and analytics
- Check case distribution

### Cases (`/en/cases`)
- View all cases
- Search and filter cases
- See case details

### Evidence (`/en/evidence`)
- Browse evidence items
- Track processing status
- View evidence types

### Alerts (`/en/alerts`)
- View AI-generated alerts
- Check severity levels
- Monitor recommendations

### Chat (`/en/chat`)
- Ask questions about cases
- Get AI-powered insights
- Analyze patterns

### Analytics (`/en/analytics`)
- View detailed statistics
- See case trends
- Officer performance metrics
- Detected patterns

## 4. Multi-Language

Switch languages using the selector in the sidebar:
- **EN** - English
- **HI** - Hindi
- **TE** - Telugu

Or change URL:
- `/en/cases` - English
- `/hi/cases` - Hindi
- `/te/cases` - Telugu

## Sample Data

The system includes sample data for 5 cases:
1. **CASE-001** - Robbery at Downtown Bank (Critical priority)
2. **CASE-002** - Missing Person Report (High priority)
3. **CASE-003** - Vehicle Theft Ring (High priority)
4. **CASE-004** - Counterfeit Document Network (Medium priority)
5. **CASE-005** - Traffic Hit and Run (Medium priority)

Each case has associated evidence, alerts, and chat history.

## What's Working

✅ Multi-language UI (English, Hindi, Telugu)  
✅ Case management and tracking  
✅ Evidence management  
✅ Alert system  
✅ AI chatbot  
✅ Analytics dashboard  
✅ Responsive design  
✅ Dark/light theme ready  

## Next Steps

1. **Connect Backend**: Set `NEXT_PUBLIC_API_URL` in `.env.local`
2. **Deploy Frontend**: Push to GitHub and deploy to Vercel
3. **Deploy Backend**: Use Railway.app, Fly.io, or Render
4. **Add Authentication**: Integrate Supabase Auth if needed
5. **Customize**: Update translations, add your branding, customize features

## Troubleshooting

### Port Already in Use
- Frontend: Use `pnpm dev -- -p 3001` for different port
- Backend: Modify `python main.py` port or use `uvicorn main:app --port 8001`

### Database Issues
- Ensure Supabase credentials are in `.env.local`
- Check that database tables exist (should be auto-created)

### Build Errors
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && pnpm install`

## File Structure Overview

```
project/
├── Frontend code
│   ├── app/[locale]/          # Localized pages
│   ├── components/ui/         # UI components
│   ├── messages/              # Translations
│   └── lib/api.ts             # Backend API client
├── Backend code
│   └── backend/main.py        # FastAPI server
├── Database
│   └── scripts/db/            # Migrations
├── Documentation
│   ├── README.md              # Full documentation
│   ├── SETUP.md               # Detailed setup
│   └── QUICKSTART.md          # This file
└── Configuration
    ├── .env.example           # Environment template
    ├── next.config.mjs        # Next.js config
    └── tailwind.config.ts     # Tailwind config
```

## Commands Reference

```bash
# Frontend
pnpm dev                       # Start dev server
pnpm build                     # Build for production
pnpm start                     # Start production server
pnpm lint                      # Run linter

# Backend
python main.py                 # Start server
uvicorn main:app --reload      # Start with auto-reload
pip install -r requirements.txt # Install dependencies

# Database
# Migrations in scripts/db/ are auto-executed
```

## Support

- See [SETUP.md](./SETUP.md) for detailed configuration
- Check [README.md](./README.md) for full documentation
- API docs: `http://localhost:8000/docs` (when backend running)

Enjoy! 🚀
