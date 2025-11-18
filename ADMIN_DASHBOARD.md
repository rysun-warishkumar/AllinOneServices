# Admin Dashboard Documentation

## Overview

The Admin Dashboard is a comprehensive management interface for the AllinOne Services platform. It provides administrators with tools to manage services, bookings, users, view analytics, and configure platform settings.

## Features

### 1. Dashboard Home (`/admin/dashboard`)
- **Statistics Cards**: Display key metrics including:
  - Total Bookings
  - Active Services
  - Customer Visits (excludes admin/internal visits)
  - Pending Assignments
- **Charts**:
  - Booking History (Line Chart) - Shows bookings over the last 7 days
  - Bookings by Status (Bar Chart) - Visual distribution of booking statuses
- **Recent Bookings Table**: Quick view of the latest bookings

### 2. Services Management (`/admin/services`)
- **Service List**: Paginated and searchable table of all services
- **CRUD Operations**:
  - Create new services
  - Edit existing services
  - Delete services
- **Service Details**: View service name, category, provider, and pricing
- **Search & Filter**: Search services by name or description

### 3. Bookings Management (`/admin/bookings`)
- **Booking List**: Comprehensive table of all bookings
- **Filtering**:
  - Filter by status (Pending, Assigned, Completed, Cancelled)
  - Search by service name or customer name
- **Provider Assignment**: Assign service providers to pending bookings
- **Status Management**: Update booking statuses (Complete, Cancel)
- **Booking Details**: View service, customer, booking time, price, and assigned provider

### 4. Users Management (`/admin/users`)
- **User List**: Paginated table of all platform users
- **User Types**: Filter by Customer, Provider, or Admin
- **Search**: Search users by name or email
- **User Management**:
  - View user details (name, email, type, registration date)
  - Delete users (admin users cannot be deleted)
- **User Type Badges**: Color-coded badges for easy identification

### 5. Reports & Analytics (`/admin/reports`)
- **Summary Statistics**:
  - Total Revenue
  - Completed Bookings
  - Active Providers
  - Total Customers
- **Charts**:
  - Revenue Over Time (Line Chart)
  - Bookings by Category (Pie Chart)
  - Top Service Providers (Bar Chart)
  - Booking Status Distribution (Bar Chart)
- **Date Range Selection**: View reports for 7, 30, 90 days, or 1 year

### 6. Settings (`/admin/settings`)
- **General Settings**:
  - Application Name
  - Support Email
  - Maintenance Mode toggle
- **System Information**: Display platform version and API URL

## Layout & Navigation

### Sidebar Navigation
- **Collapsible**: Sidebar can be collapsed/expanded
- **Responsive**: Automatically hides on mobile, shows hamburger menu
- **Menu Items**:
  - 📊 Dashboard
  - 🔧 Services Management
  - 📅 Bookings Management
  - 👥 Users Management
  - 📈 Reports
  - ⚙️ Settings
- **Active State**: Current page is highlighted in the sidebar

### Top Navigation Bar
- **Application Name**: "AllinOne Services" branding
- **User Info**: Display logged-in admin name and role
- **Logout Button**: Red button to log out

## API Endpoints

### Dashboard Data
- `GET /api/admin/dashboard-data` - Get dashboard statistics and charts data

### Services Management
- `GET /api/admin/services` - Get all services (with search)
- `POST /api/admin/services` - Create a new service
- `PUT /api/admin/services/:id` - Update a service
- `DELETE /api/admin/services/:id` - Delete a service

### Bookings Management
- `GET /api/bookings/all` - Get all bookings (with filters)
- `PATCH /api/bookings/:id/assign-provider` - Assign provider to booking
- `PATCH /api/bookings/:id/status` - Update booking status

### Users Management
- `GET /api/admin/users` - Get all users (with filters)
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user

### Reports
- `GET /api/admin/reports` - Get reports data (with date range)

### Visit Tracking
- `POST /api/admin/track-visit` - Track customer visits (excludes admin visits)

## Visit Tracking

Customer visits are automatically tracked when:
- Unauthenticated users browse the platform
- Customers access customer pages

Visits are NOT tracked for:
- Admin dashboard access
- Provider dashboard access
- Internal API calls

The visit tracking is implemented via the `useVisitTracking` hook and is called automatically on customer-facing pages.

## Security

- All admin routes are protected with JWT authentication
- Role-based access control ensures only admin users can access
- Admin users cannot be deleted
- Admin user types cannot be changed

## Responsive Design

- **Desktop**: Full sidebar navigation, all features visible
- **Tablet**: Collapsible sidebar, optimized layouts
- **Mobile**: Hamburger menu, stacked layouts, touch-friendly buttons

## Theme & Styling

- **Color Scheme**:
  - Primary: Blue (#0ea5e9)
  - Sidebar: Dark slate (#1e293b)
  - Success: Green
  - Warning: Yellow
  - Danger: Red
- **Modern UI**: Clean, minimal design with proper spacing
- **Consistent Styling**: Tailwind CSS for uniform appearance

## Usage

1. **Login as Admin**: Use admin credentials to access the dashboard
2. **Navigate**: Use the sidebar to switch between modules
3. **Manage**: Use CRUD operations to manage services, bookings, and users
4. **Analyze**: View reports and analytics in the Reports section
5. **Configure**: Update platform settings in the Settings page

## Future Enhancements

- Real-time notifications for new bookings
- Export reports to PDF/Excel
- Advanced filtering and sorting options
- Bulk operations for bookings and services
- Email notifications for booking assignments
- Activity logs and audit trails

