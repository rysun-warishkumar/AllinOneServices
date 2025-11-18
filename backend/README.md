# AllinOne Services - Backend API

Backend API for the AllinOne Services marketplace platform.

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MySQL (via XAMPP)
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up the database:**
   - Start XAMPP and ensure MySQL is running
   - Open phpMyAdmin (http://localhost/phpmyadmin)
   - Import the schema from `database/schema.sql` or run it in MySQL command line

3. **Configure environment variables:**
   - Copy `.env.example` to `.env`
   - Update the database credentials and other settings:
     ```env
     PORT=5000
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=your_password
     DB_NAME=allinone_services
     JWT_SECRET=your_super_secret_jwt_key
     APP_NAME=AllinOne Services
     FRONTEND_URL=http://localhost:3000
     ```

4. **Run the server:**
   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

5. **Access API Documentation:**
   - Open http://localhost:5000/api-docs in your browser

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile (Protected)

### Service Providers
- `POST /api/service-providers/profile` - Create provider profile (Provider only)
- `GET /api/service-providers/profile` - Get own profile (Provider only)
- `PUT /api/service-providers/profile` - Update profile (Provider only)
- `GET /api/service-providers` - Get all providers (Admin only)

### Services
- `POST /api/services` - Create a service (Provider only)
- `GET /api/services` - Get all services (Public)
- `GET /api/services/:id` - Get service by ID (Public)
- `PUT /api/services/:id` - Update service (Provider only)
- `DELETE /api/services/:id` - Delete service (Provider only)

### Bookings
- `POST /api/bookings` - Create a booking (Customer only)
- `GET /api/bookings/my-bookings` - Get my bookings (Customer only)
- `GET /api/bookings/all` - Get all bookings (Admin only)
- `GET /api/bookings/:id` - Get booking by ID (Protected)
- `PATCH /api/bookings/:id/assign-provider` - Assign provider (Admin only)
- `PATCH /api/bookings/:id/status` - Update booking status (Protected)

### Reviews
- `POST /api/reviews` - Create a review (Customer only)
- `GET /api/reviews/service/:service_id` - Get reviews for a service (Public)

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Default Admin Credentials

After running the schema, you can login with:
- Email: `admin@allinone.com`
- Password: `admin123`

**Important:** Change the admin password after first login!

## Project Structure

```
backend/
├── config/          # Configuration files
├── controllers/     # Route controllers
├── database/        # Database schema and migrations
├── middlewares/     # Custom middlewares
├── models/          # Database models
├── routes/          # API routes
├── utils/           # Utility functions
├── server.js        # Entry point
└── package.json     # Dependencies
```

