# B-Healthcare Inventory Management System

## 1. Project Overview

**Project Name:** B-Healthcare (Barangay Healthcare Inventory System)

**Type:** Web Application (Next.js + Supabase)

**Core Functionality:** A professional inventory management system for barangay health facilities to track medicine stock, manage vaccinations, and provide real-time alerts for low stock levels.

**Target Users:** 
- Barangay Health Workers (BHW)
- Municipal Health Officers
- Pharmacy Staff
- Healthcare Administrators

---

## 2. UI/UX Specification

### Layout Structure

**Main Navigation (Sidebar - 280px width)**
- Logo & Brand Name
- Dashboard
- Medicine Inventory
- Categories (Vaccines, Medicines, Supplies)
- Alerts & Notifications
- Reports
- Settings

**Content Area**
- Top Bar with Search, Notifications Bell, User Profile
- Main Content Grid (Responsive)
- Footer with system info

**Responsive Breakpoints**
- Desktop: 1280px+ (Full sidebar)
- Tablet: 768px (Collapsiblepx-1279 sidebar)
- Mobile: <768px (Bottom navigation)

### Visual Design

**Color Palette**
```
Primary:        #0F766E (Teal-700) - Main actions, headers
Primary Light:  #14B8A6 (Teal-500) - Hover states
Primary Dark:   #0D9488 (Teal-600) - Active states
Secondary:      #6366F1 (Indigo-500) - Accents
Background:     #F8FAFC (Slate-50) - Main background
Surface:        #FFFFFF - Cards, panels
Surface Alt:    #F1F5F9 (Slate-100) - Alternate sections

// Risk Colors
Critical:       #DC2626 (Red-600) - Out of stock
High Risk:      #EA580C (Orange-600) - Very low stock
Medium Risk:    #CA8A04 (Yellow-600) - Low stock
Low Risk:       #16A34A (Green-600) - Adequate stock
Healthy:        #059669 (Emerald-600) - Well stocked

// Text Colors
Text Primary:   #1E293B (Slate-800)
Text Secondary: #64748B (Slate-500)
Text Muted:     #94A3B8 (Slate-400)
```

**Typography**
```
Font Family:    "Plus Jakarta Sans", system-ui, sans-serif
Heading 1:      32px, 700 weight, -0.02em
Heading 2:      24px, 600 weight, -0.01em
Heading 3:      20px, 600 weight
Body:           16px, 400 weight, 1.6 line-height
Small:          14px, 400 weight
Caption:        12px, 500 weight, uppercase, 0.05em
```

**Spacing System**
```
xs:   4px
sm:   8px
md:   16px
lg:   24px
xl:   32px
2xl:  48px
3xl:  64px
```

**Visual Effects**
```
Card Shadow:    0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)
Hover Shadow:   0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)
Border Radius:  12px (cards), 8px (buttons), 6px (inputs)
Transitions:    200ms ease-out (all interactions)
```

### Components

**Cards**
- Medicine Card: Image, Name, Category, Stock Level, Risk Badge
- Alert Card: Severity icon, Message, Timestamp, Action buttons
- Stats Card: Icon, Value, Label, Trend indicator

**Buttons**
- Primary: Teal background, white text
- Secondary: White background, teal border
- Danger: Red background, white text
- Ghost: Transparent, teal text

**Badges/Tags**
- Risk Level badges with color coding
- Category pills
- Status indicators

**Forms**
- Input fields with floating labels
- Select dropdowns with search
- Number inputs with +/- controls
- Date pickers

**Tables**
- Sortable columns
- Pagination
- Row actions (Edit, Delete, View)
- Bulk selection

**Modals**
- Add/Edit Medicine
- Stock Adjustment
- Alert Details
- Confirmation dialogs

---

## 3. Functionality Specification

### Core Features

#### 3.1 Dashboard
- **Overview Stats**
  - Total medicines in inventory
  - Low stock alerts count
  - Critical (out of stock) count
  - Categories breakdown
  
- **Recent Activity**
  - Latest stock movements
  - Recent alerts
  - Last restocks
  
- **Quick Actions**
  - Add new medicine
  - Generate report
  - View all alerts

#### 3.2 Medicine Inventory
- **Medicine List**
  - Search by name, category, barcode
  - Filter by category, risk level, status
  - Sort by name, quantity, expiry, risk
  
- **Medicine Details**
  - Name, Generic Name, Brand
  - Category (Vaccines, Medicines, Medical Supplies)
  - Current stock quantity
  - Minimum threshold
  - Maximum capacity
  - Unit of measurement
  - Expiry date
  - Supplier information
  - Location in pharmacy
  - Batch number
  
- **Stock Management**
  - Add new stock (with batch info)
  - Remove stock (used, expired, damaged)
  - Stock transfer between locations
  - Stock history/audit trail

#### 3.3 Categories Focus

**Vaccinations**
- Vaccine name, type (COVID, Flu, Hepatitis, etc.)
- Doses required per patient
- Storage requirements (temperature)
- Expiry tracking
- Patient vaccination records link
  
**Medicines**
- Prescription/OTC classification
- Dosage forms (tablet, syrup, injection, etc.)
- Strength
- Contraindications

**Medical Supplies**
- Gloves, masks, syringes
- Bandages, wound care
- Diagnostic tools

#### 3.4 Color-Coded Risk Alert System

**Risk Levels & Thresholds**
| Level | Color | Condition | Action |
|-------|-------|-----------|--------|
| Critical | 🔴 Red | Stock = 0 | Immediate restock required |
| High | 🟠 Orange | Stock ≤ 10% of min threshold | Urgent restock |
| Medium | 🟡 Yellow | Stock ≤ 25% of min threshold | Plan restock |
| Low | 🟢 Green | Stock > 25% of min threshold | Adequate |
| Healthy | 💚 Emerald | Stock ≥ 50% of max capacity | Well stocked |

**Alert Features**
- Real-time dashboard alerts
- Notification bell with count
- Email/SMS notifications (configurable)
- Auto-generated reorder requests
- Alert history log

#### 3.5 Barangay Tracking
- Multiple barangay locations support
- Per-barangay inventory view
- Stock transfer between barangays
- Aggregate reporting across all barangays
- Local community health integration

#### 3.6 Reports & Analytics
- Inventory status report
- Stock movement report
- Expiry forecast
- Consumption patterns
- Baranggay comparison
- Export to PDF/Excel

### User Interactions

**Search & Filter**
- Global search across all medicines
- Advanced filters with multiple criteria
- Saved filter presets

**Bulk Actions**
- Select multiple items
- Bulk update stock
- Bulk delete (with confirmation)
- Bulk export

**Notifications**
- In-app notifications
- Toast messages for actions
- Badge counts on navigation items

### Data Handling

**Supabase Database Tables**
1. `medicines` - Main inventory
2. `categories` - Medicine categories
3. `stock_movements` - Audit trail
4. `alerts` - Alert history
5. `barangays` - Location management
6. `users` - User accounts
7. `notifications` - User notifications

**MCP Model Integration**
- AI-powered stock prediction
- Automated reorder suggestions
- Anomaly detection in consumption
- Natural language queries for reports

---

## 4. Acceptance Criteria

### Visual Checkpoints
- [ ] Sidebar navigation displays correctly
- [ ] Dashboard shows all stat cards with real data
- [ ] Medicine cards display with correct risk colors
- [ ] Tables are sortable and paginated
- [ ] Forms validate input correctly
- [ ] Modals open/close smoothly
- [ ] Responsive layout works on all breakpoints

### Functional Checkpoints
- [ ] Can add new medicine with all fields
- [ ] Can update stock levels
- [ ] Risk colors update automatically based on thresholds
- [ ] Alerts are generated when stock is low
- [ ] Search returns relevant results
- [ ] Filters work correctly
- [ ] Data persists in Supabase
- [ ] Navigation between pages works

### Performance
- [ ] Initial page load < 3 seconds
- [ ] Search results appear < 500ms
- [ ] Smooth animations at 60fps
- [ ] No console errors in production

---

## 5. Technical Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** CSS Modules + CSS Variables
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **State Management:** React Context + SWR for data fetching
- **Icons:** Lucide React
- **Charts:** Recharts
- **MCP Integration:** Model Context Protocol for AI features
