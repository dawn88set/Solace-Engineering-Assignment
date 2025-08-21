# Solace Health - Healthcare Advocate Platform

A modern Next.js application for connecting patients with healthcare advocates. Features include advocate search, appointment scheduling, review system, and user authentication.

## 🚀 Features

- **Advocate Directory**: Search and filter healthcare advocates by specialty
- **User Authentication**: Complete registration and login system
- **Appointment Scheduling**: Interactive calendar with time slot booking
- **Review System**: Rate and review healthcare advocates
- **Schedule Management**: View, modify, and cancel appointments
- **Modern UI**: Glassmorphism design with smooth animations
- **Real-time Updates**: Toast notifications and confirmation dialogs
- **Responsive Design**: Works on all device sizes

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Drizzle ORM
- **Database**: PostgreSQL
- **Authentication**: Custom JWT-less authentication with bcrypt
- **UI Components**: Lucide React icons, Custom modals and toasts
- **Deployment**: Docker support included

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (version 18 or higher)
- **npm** or **yarn**
- **Docker** and **Docker Compose**

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd solace-candidate-assignment-main
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

The project includes a `.env` file with database configuration:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5433/solaceassignment
```

### 4. Database Setup

#### Start PostgreSQL with Docker

```bash
docker compose up -d
```

This will start PostgreSQL on port `5433` (avoiding conflicts with local installations).

#### Create and Setup Database

The database setup is handled through custom migration scripts:

```bash
# Create advocates table and seed with 20 advocates
docker cp ./scripts/migrate-and-seed.sql solace-candidate-assignment-main-db-1:/tmp/migrate-and-seed.sql
docker exec solace-candidate-assignment-main-db-1 psql -U postgres -d solaceassignment -f /tmp/migrate-and-seed.sql

# Create users table for authentication
docker cp ./scripts/create-users-table.sql solace-candidate-assignment-main-db-1:/tmp/create-users-table.sql
docker exec solace-candidate-assignment-main-db-1 psql -U postgres -d solaceassignment -f /tmp/create-users-table.sql

# Create reviews and appointments tables
docker cp ./scripts/create-reviews-appointments.sql solace-candidate-assignment-main-db-1:/tmp/create-reviews-appointments.sql
docker exec solace-candidate-assignment-main-db-1 psql -U postgres -d solaceassignment -f /tmp/create-reviews-appointments.sql
```

### 5. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔐 Test Account

A test user account is automatically created during setup:

- **Email**: `test@example.com`
- **Password**: `password123`

## 📊 Database Schema

The application uses the following main tables:

- **advocates**: Healthcare advocate profiles with specialties
- **users**: User authentication and profiles
- **appointments**: Scheduled appointments between users and advocates
- **reviews**: User reviews and ratings for advocates

## 🎯 Key Features Guide

### User Authentication
1. Click "Sign In" in the header
2. Use test credentials or register a new account
3. Access user dropdown for schedule management

### Browsing Advocates
- Search by name or specialty
- Infinite scroll for large datasets
- Card-based responsive layout

### Booking Appointments
1. Click "View Profile" on any advocate
2. Go to "Availability" tab
3. Select date and time from interactive calendar
4. Add optional notes and confirm booking

### Managing Schedule
1. Click your name in header dropdown
2. Select "My Schedules"
3. View all appointments with status indicators
4. Modify or cancel appointments with confirmation dialogs

### Writing Reviews
1. Open advocate profile
2. Go to "Reviews & Comments" tab
3. Click "Write a Review" (requires login)
4. Rate 1-5 stars and write your experience

## 🛠️ Development Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Database operations
npm run generate    # Generate Drizzle migrations
npm run migrate:up  # Apply migrations
```

## 🐳 Docker Development

The project includes Docker Compose configuration:

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f

# Stop services
docker compose down
```

## 📁 Project Structure

```
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── api/               # API routes
│   │   │   ├── advocates/     # Advocate endpoints
│   │   │   ├── appointments/  # Appointment management
│   │   │   ├── reviews/       # Review system
│   │   │   ├── user-login/    # Authentication
│   │   │   └── user-register/ # User registration
│   │   └── globals.css        # Global styles
│   ├── components/            # React components
│   │   ├── AdvocateCard.tsx  # Advocate display card
│   │   ├── AuthModal.tsx     # Login/register modal
│   │   ├── UserDropdown.tsx  # User menu and schedules
│   │   ├── ViewProfileDialog.tsx # Advocate profile modal
│   │   ├── AppointmentScheduler.tsx # Calendar booking
│   │   ├── ConfirmationDialog.tsx # Confirmation modals
│   │   ├── ModifyAppointmentModal.tsx # Edit appointments
│   │   └── Toast.tsx         # Notification system
│   ├── contexts/             # React contexts
│   │   └── AuthContext.tsx   # Authentication state
│   ├── db/                   # Database configuration
│   │   └── schema.ts         # Drizzle schema
│   ├── hooks/                # Custom React hooks
│   ├── types/                # TypeScript definitions
│   └── utils/                # Utility functions
├── scripts/                  # Database migration scripts
├── docker-compose.yml        # Docker configuration
└── tailwind.config.js       # Tailwind CSS config
```

## 🔧 Configuration

### Database Configuration
- PostgreSQL runs on port 5433 (Docker)
- Database name: `solaceassignment`
- Connection managed via Drizzle ORM

### API Endpoints
- `GET /api/advocates` - Fetch advocates with search and pagination
- `POST /api/user-login` - User authentication
- `POST /api/user-register` - User registration
- `GET|POST /api/appointments` - Appointment management
- `PUT|DELETE /api/appointments/[id]` - Modify/cancel appointments
- `GET|POST /api/reviews` - Review management

## 🎨 UI/UX Features

- **Glassmorphism Navigation**: Apple-style translucent header
- **Infinite Scroll**: Smooth loading of advocate listings
- **Interactive Calendar**: Visual date and time selection
- **Toast Notifications**: Professional success/error messages
- **Confirmation Dialogs**: Beautiful modal confirmations
- **Responsive Design**: Mobile-first approach
- **Loading States**: Skeleton loaders and spinners

## 🚀 Deployment

### Environment Variables
Ensure these environment variables are set in production:

```env
DATABASE_URL=your_production_database_url
```

### Build and Deploy
```bash
npm run build
npm start
```

## 🔍 Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running on port 5433
- Check Docker container status: `docker ps`
- Verify database exists: `docker exec -it solace-candidate-assignment-main-db-1 psql -U postgres -l`

### Port Conflicts
- If port 5433 is in use, modify `docker-compose.yml`
- Update `DATABASE_URL` in `.env` accordingly

### Migration Issues
- Reset database: `docker compose down -v && docker compose up -d`
- Re-run migration scripts in order

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is for demonstration purposes as part of a candidate assignment.

---

**Built with ❤️ using Next.js, TypeScript, and modern web technologies.**