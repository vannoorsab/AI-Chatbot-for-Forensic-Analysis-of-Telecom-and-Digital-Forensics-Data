# AI Case Management System

An intelligent case management system for law enforcement with AI-powered analysis, pattern detection, evidence tracking, and multi-language support.

## Features

### Core Features
- **Case Management**: Create, track, and manage criminal cases with priority levels and status tracking
- **Evidence Management**: Log and track physical and digital evidence with chain of custody
- **Alert System**: AI-generated alerts for critical insights and patterns
- **Pattern Detection**: Automatic identification of patterns across cases (organized crime, theft rings, etc.)
- **AI Chatbot**: Interactive assistant for case analysis and recommendations
- **Analytics Dashboard**: Comprehensive statistics, trends, and performance metrics

### Multi-Language Support
- English
- Hindi (हिन्दी)
- Telugu (తెలుగు)

Automatic language switching via URL routing: `/en`, `/hi`, `/te`

### Intelligence Features
- AI-powered case analysis with recommendations
- Evidence processing and forensic analysis
- Pattern detection across historical cases
- Risk assessment and prioritization
- Officer performance analytics

## Tech Stack

### Frontend
- **Framework**: Next.js 16 with React 19
- **Styling**: Tailwind CSS 4 with shadcn/ui components
- **Internationalization**: next-intl for multi-language support
- **Charts**: Recharts for data visualization
- **State Management**: React hooks + SWR for data fetching

### Backend
- **Framework**: Python FastAPI
- **Database**: Supabase PostgreSQL
- **Authentication**: Optional (can be added to Supabase)
- **API Documentation**: Swagger/OpenAPI (auto-generated at `/docs`)

### Infrastructure
- **Frontend Hosting**: Vercel
- **Backend Hosting**: Railway.app, Fly.io, or Render
- **Database**: Supabase (PostgreSQL)

## Quick Start

### Prerequisites
- Node.js 18+ (for frontend)
- Python 3.9+ (for backend)
- Supabase account (database already configured)

### Frontend Setup

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase credentials

# Run development server
pnpm dev
```

Visit `http://localhost:3000/en` to access the application.

### Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your Supabase credentials

# Run backend server
python main.py
```

Backend API will be available at `http://localhost:8000`

API documentation: `http://localhost:8000/docs`

## Project Structure

```
.
├── app/
│   ├── layout.tsx              # Root layout with i18n setup
│   ├── page.tsx                # Root redirect
│   └── [locale]/               # Localized pages
│       ├── layout.tsx          # Sidebar and navigation
│       ├── page.tsx            # Dashboard
│       ├── cases/              # Case management
│       ├── evidence/           # Evidence tracking
│       ├── alerts/             # Alert monitoring
│       ├── chat/               # AI chatbot
│       └── analytics/          # Analytics dashboard
├── components/
│   └── ui/                     # shadcn/ui components
├── lib/
│   ├── api.ts                  # Backend API client
│   └── utils.ts                # Utility functions
├── messages/
│   ├── en.json                 # English translations
│   ├── hi.json                 # Hindi translations
│   └── te.json                 # Telugu translations
├── scripts/
│   └── db/                     # Database migrations
├── backend/
│   ├── main.py                 # FastAPI application
│   ├── requirements.txt        # Python dependencies
│   └── .env                    # Backend configuration
├── middleware.ts               # i18n middleware
├── i18n.ts                     # i18n configuration
└── SETUP.md                    # Detailed setup guide
```

## Database Schema

### Tables
- **cases** - Criminal case records
- **evidence** - Physical and digital evidence items
- **alerts** - AI-generated alerts and insights
- **case_patterns** - Detected patterns across cases
- **chat_history** - Chatbot conversation logs

## API Endpoints

### Cases
- `GET /api/cases` - List all cases
- `POST /api/cases` - Create new case
- `GET /api/cases/{id}` - Get case details
- `POST /api/cases/{id}/analyze` - AI case analysis

### Evidence
- `GET /api/evidence` - List all evidence
- `POST /api/evidence` - Add evidence
- `POST /api/evidence/{id}/process` - Process evidence

### Other
- `GET /api/alerts` - Get alerts
- `GET /api/patterns/detect` - Detect patterns
- `POST /api/chat` - Chat with AI
- `GET /api/analytics/summary` - Analytics data

Full API documentation available at backend `/docs` endpoint.

## Deployment

### Frontend (Vercel)
1. Push code to GitHub
2. Import repository in Vercel
3. Set environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_API_URL` (backend URL)
4. Deploy

### Backend (Railway.app)
1. Create Railway account
2. Connect GitHub repository
3. Add environment variables
4. Deploy

See [SETUP.md](./SETUP.md) for detailed deployment instructions.

## Environment Variables

### Frontend (.env.local)
```env
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Backend (.env)
```env
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
```

## Features in Detail

### Dashboard
- Real-time case statistics
- Case trend analysis
- Priority distribution
- Status overview
- Evidence processing metrics

### Cases Management
- Full CRUD operations
- Priority-based filtering
- Status tracking
- Officer assignment
- Case type categorization

### Evidence Management
- Evidence logging
- Chain of custody tracking
- AI-based analysis
- Processing status monitoring
- Multiple evidence types (video, forensic, documents, GPS, physical)

### Alert System
- Pattern match alerts
- Critical evidence notifications
- Lead generation alerts
- Case resolution tracking
- Severity levels (Low, Medium, High, Critical)

### AI Chatbot
- Interactive case queries
- Pattern analysis responses
- System status inquiries
- Recommendations engine
- Conversation history

### Analytics
- Case distribution by type
- Status trends over time
- Resolution time analysis
- Officer performance metrics
- Detected pattern dashboard
- Risk assessment

## Security Notes

- No authentication required for MVP (can be added with Supabase Auth)
- All data stored in Supabase with PostgreSQL
- API calls use JSON over HTTP
- Consider implementing JWT authentication for production
- Use Row Level Security (RLS) for data isolation

## Future Enhancements

- User authentication and role-based access
- Advanced AI models for pattern detection
- Real-time notifications
- Mobile app (React Native)
- Integration with external law enforcement databases
- Advanced search and filtering
- Case workflow automation
- Evidence image recognition

## Support & Documentation

- [Setup Guide](./SETUP.md) - Detailed setup and deployment instructions
- [API Documentation](http://localhost:8000/docs) - Interactive API docs (when backend running)
- [Next.js Documentation](https://nextjs.org/docs)
- [FastAPI Documentation](https://fastapi.tiangolo.com)
- [Supabase Documentation](https://supabase.com/docs)

## License

This project is provided as-is for law enforcement case management purposes.

## Contributing

Feel free to submit issues, feature requests, or pull requests to improve this system.
