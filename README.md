# Mess Management System

A comprehensive web application for managing employee accommodations, including mess halls, rooms, and employee assignments with real-time analytics and reporting capabilities.

## 📋 Project Overview

The Mess Management System is designed to help companies efficiently manage employee housing and accommodation facilities. The system provides tools for tracking mess halls, room assignments, employee data, and generates insightful analytics to support operational decisions.

### Key Capabilities
- **Mess Management**: Track and manage mess hall facilities with capacity monitoring
- **Room Management**: Monitor room assignments, capacity, and status tracking  
- **Employee Management**: Complete employee lifecycle management with status tracking
- **Real-time Analytics**: Interactive charts and reports for operational insights
- **Data Export**: Advanced filtering and export capabilities for reporting needs

## 🛠️ Tech Stack

- **Frontend Framework**: Next.js 14+ (App Router)
- **Styling**: TailwindCSS
- **Database**: Supabase (PostgreSQL)
- **ORM**: Drizzle ORM
- **Authentication**: Supabase Auth
- **Caching Strategy**: 
  - `unstable_cache` for optimized data fetching
  - `unstable_noStore` for real-time form actions
- **Charts & Visualization**: Recharts
- **Development Hosting**: Vercel
- **Production Hosting**: Client-provided infrastructure

## ✨ Features

### 🔐 Authentication System
- Secure login/register with Supabase Auth
- Session management and user verification
- Role-based access control

### 🏢 Mess Management
- **Detail Dashboard**: Complete mess overview with key metrics
- **Analytics**: 
  - Total rooms and employee counts
  - Room capacity status tracking
  - Employee distribution charts (status, gender, role)
  - Population analytics per room (bar charts)
  - Room distribution analytics (pie charts)
- **Navigation**: Seamless access to related rooms and employees

### 🏠 Room Management
- **Room Dashboard**: Comprehensive room analytics
- **Key Metrics**:
  - Employee count and demographics
  - Gender and status distribution
  - Role-based employee breakdown
- **Interactive Charts**:
  - Employee growth trends (line charts)
  - Distribution analytics (pie charts)
- **Advanced Data Table**: Complete employee listing with filtering

### 👥 Employee Management
- **Full CRUD Operations**: Create, read, update, delete employee records
- **Status Tracking**: Active/inactive employee monitoring
- **Assignment Management**: Room and mess assignments
- **Profile Management**: Complete employee profile data

### 📊 Advanced Analytics & Reporting
- **Advanced Data Table**: 
  - Multi-column filtering and sorting
  - Advanced search functionality
  - Pagination with customizable page sizes
  - Column visibility controls
  - Bulk operations support
- **Export Capabilities**: Excel export with custom formatting
- **Real-time Data Sync**: Automatic updates across all interfaces

### 🔄 Automated Systems
- **Database Triggers**: Automatic capacity status updates
- **Real-time Sync**: Instant data synchronization across sessions
- **Cache Management**: Optimized performance with intelligent caching

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+ and npm/yarn
- Supabase account and project
- Git for version control

### 1. Clone Repository
```bash
git clone <repository-url>
cd mess-management-system
```

### 2. Install Dependencies
```bash
npm install
# or
yarn install
```

### 3. Environment Configuration
```bash
cp .env.example .env
```

### 4. Configure Environment Variables
Add the following variables to your `.env`:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
DATABASE_URL=YOUR_DB_URL
```

### 5. Database Setup

#### Connect to Supabase
Ensure your Supabase project is configured with the correct database URL and keys.

#### Run Database Migrations
```bash
npm run db:generate
npm run db:migrate
```

#### Seed Initial Data (Optional)
```bash
npm run db:seed
```

### 6. Development Server
```bash
npm run dev
# or
yarn dev
```

The application will be available at `http://localhost:3000`

### 7. Build for Production
```bash
npm run build
npm start
```

## 🚀 Deployment

### Vercel Deployment (Development)
1. Connect your GitHub repository to Vercel
2. Configure environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Client Hosting Deployment
1. Build the application: `npm run build`
2. Transfer build files to client hosting environment
3. Configure environment variables on hosting platform
4. Ensure database connectivity to Supabase
5. Set up domain and SSL certificates as needed

### Database Migration for Production
1. Export development schema from Supabase
2. Set up production Supabase project (client-managed)
3. Import schema and run migrations
4. Update environment variables to point to production database
5. Test all functionality in production environment

## 📁 Project Structure

```
mess-management-system/
├── app/                    # Next.js App Router pages
├── components/             # Reusable UI components
├── lib/                   # Utility functions and configurations
├── drizzle/               # Database schema and migrations
├── public/                # Static assets
├── types/                 # TypeScript type definitions
├── .env.example           # Environment variables template
├── drizzle.config.ts      # Drizzle ORM configuration
├── next.config.js         # Next.js configuration
└── package.json           # Project dependencies
```

## 🔧 Key Configuration Files

- **`drizzle.config.ts`**: Database ORM configuration
- **`next.config.js`**: Next.js build and runtime configuration  
- **`.env`**: Environment variables (not committed to git)
- **`tailwind.config.js`**: TailwindCSS styling configuration

## 🐛 Troubleshooting

### Common Issues
1. **Database Connection**: Verify Supabase credentials and network connectivity
2. **Environment Variables**: Ensure all required variables are set correctly
3. **Build Errors**: Check Node.js version compatibility (18+ required)
4. **Authentication Issues**: Verify Supabase Auth configuration

### Support Channels
- **Technical Issues**: Contact development team
- **Database Issues**: Coordinate with client IT team
- **Hosting Issues**: Contact client hosting provider

## 📞 Support & Contact

**Developer**: Ahmad Yusuf Ar-Rafi  
**GitHub**: [@Ahmad-Yu2up-Ar-Raf](https://github.com/Ahmad-Yu2up-Ar-Raf)  
**Project Repository**: [GitHub Repository Link]

For technical support during deployment and setup, please coordinate through the designated project manager or IT liaison.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.

---

**Note**: This documentation is designed for technical teams handling deployment and maintenance. For user guides and operational procedures, please refer to the separate user documentation.