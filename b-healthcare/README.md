# B-Healthcare Inventory Management System

A professional medicine inventory management system for barangay health facilities, built with Next.js, Supabase, and MCP model integration.

## Features

### Core Features
- **Medicine Inventory Management** - Track all medicines, vaccines, and medical supplies
- **Color-Coded Risk Alerts** - Visual indicators for stock levels:
  - 🔴 Critical (Out of Stock)
  - 🟠 High Risk (Very Low Stock)
  - 🟡 Medium Risk (Low Stock)
  - 🟢 Low Risk (Adequate Stock)
  - 💚 Healthy (Well Stocked)
- **Barangay Tracking** - Manage inventory across multiple barangay locations
- **Vaccination Focus** - Dedicated tracking for vaccines and immunizations
- **Real-time Alerts** - Automatic notifications for low stock items
- **Professional UI** - Modern, clean design with smooth animations

### Additional Features
- Category-based organization (Vaccines, Medicines, Medical Supplies)
- Search and filter functionality
- Grid and list view options
- Stock movement tracking
- Expiry date monitoring
- User management

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **Icons:** Lucide React
- **MCP:** Model Context Protocol for AI features

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
```bash
cd b-healthcare
```

2. Install dependencies:
```bash
npm install
```

3. Set up Supabase:

   a. Create a new Supabase project at [supabase.com](https://supabase.com)
   
   b. Go to the SQL Editor in your Supabase dashboard
   
   c. Copy and run the SQL schema from `supabase/schema.sql`

4. Configure environment variables:

   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

   Get these values from your Supabase project settings (Settings → API)

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
b-healthcare/
├── src/
│   ├── app/               # Next.js App Router pages
│   │   ├── page.tsx       # Dashboard
│   │   ├── medicines/      # Medicine inventory pages
│   │   ├── vaccines/      # Vaccines page
│   │   ├── supplies/      # Medical supplies page
│   │   ├── alerts/        # Alerts page
│   │   ├── barangays/     # Barangay tracking
│   │   ├── reports/      # Reports page
│   │   ├── settings/      # Settings page
│   │   └── users/        # User management
│   ├── components/       # Reusable UI components
│   │   ├── Sidebar.tsx
│   │   ├── Topbar.tsx
│   │   ├── StatCard.tsx
│   │   ├── MedicineCard.tsx
│   │   └── AlertCard.tsx
│   └── lib/              # Utilities and configurations
│       ├── supabase.ts   # Supabase client & types
│       └── mcp-server.ts # MCP server integration
├── supabase/
│   └── schema.sql        # Database schema
└── package.json
```

## Database Schema

The system includes the following tables:

- **categories** - Medicine categories (Vaccines, Medicines, Supplies)
- **medicines** - Main inventory table
- **barangays** - Location management
- **stock_movements** - Audit trail for stock changes
- **alerts** - Low stock and critical alerts
- **users** - User accounts
- **notifications** - User notifications

## Risk Level Calculation

Stock levels are automatically calculated based on:

- `Critical`: Stock = 0
- `High`: Stock ≤ 10% of minimum threshold
- `Medium`: Stock ≤ 25% of minimum threshold
- `Low`: Stock > 25% of minimum threshold
- `Healthy`: Stock ≥ 50% of maximum capacity

## MCP Integration

The MCP (Model Context Protocol) server provides:

- Inventory overview with AI-powered risk analysis
- Automated alert generation
- Stock prediction and reorder suggestions
- Natural language queries for reports

## License

MIT
