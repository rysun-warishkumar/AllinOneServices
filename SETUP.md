# Setup Guide - AllinOne Services

## Quick Start

### 1. Database Setup

1. **Start XAMPP**
   - Open XAMPP Control Panel
   - Start Apache and MySQL services

2. **Create Database**
   - Open phpMyAdmin (http://localhost/phpmyadmin)
   - Import `backend/database/schema.sql` or run it in MySQL command line
   - The script will create the database and all required tables
   - A default admin user will be created:
     - Email: `admin@allinone.com`
     - Password: `admin123`

3. **Generate Admin Password Hash (Optional)**
   If you want to change the admin password hash:
   ```bash
   cd backend
   node utils/generateAdminHash.js
   ```
   Copy the generated hash to `backend/database/schema.sql`

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=allinone_services
DB_PORT=3306

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

APP_NAME=AllinOne Services
FRONTEND_URL=http://localhost:3000
```

Start backend:
```bash
npm run dev
```

Backend will run on http://localhost:5000
API docs available at http://localhost:5000/api-docs

### 3. Frontend Setup

```bash
cd frontend
npm install
```

(Optional) Create `.env` file:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start frontend:
```bash
npm start
```

Frontend will run on http://localhost:3000

## Testing the Application

### 1. Test as Admin
- Login with: `admin@allinone.com` / `admin123`
- Go to Admin Dashboard
- View pending bookings
- Assign providers to bookings

### 2. Test as Provider
- Register a new account (select "Provide Services")
- Create provider profile
- Add services
- View assigned bookings

### 3. Test as Customer
- Register a new account (select "Book Services")
- Browse services
- Book a service
- View booking status
- Wait for admin to assign provider

## Common Issues

### Database Connection Error
- Ensure MySQL is running in XAMPP
- Check database credentials in `.env`
- Verify database `allinone_services` exists

### CORS Error
- Ensure `FRONTEND_URL` in backend `.env` matches frontend URL
- Check that backend is running

### Authentication Issues
- Clear browser localStorage
- Verify JWT_SECRET is set in backend `.env`
- Check token expiration

### Port Already in Use
- Change PORT in backend `.env` (default: 5000)
- Or change React port: `PORT=3001 npm start`

## Changing Portal Name

To change "AllinOne Services" to your preferred name:

1. **Backend**: Update `APP_NAME` in `backend/.env`
2. **Frontend**: Update `name` in `frontend/src/config/app.js`

## Next Steps

- Change admin password after first login
- Update JWT_SECRET in production
- Configure proper CORS for production
- Set up SSL/HTTPS for production
- Configure environment-specific settings

