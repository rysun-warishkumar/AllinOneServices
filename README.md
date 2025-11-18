# AllinOne Services - Service Marketplace Platform

A comprehensive service marketplace web application where multiple service providers can onboard, users can book services, and bookings are assigned to providers by admin.

## 🚀 Features

- **Multi-role Authentication**: Separate registration/login for customers, service providers, and admins
- **Service Provider Onboarding**: Providers can create profiles and list their services
- **Service Browsing**: Users can browse, search, and filter services by category
- **Booking System**: Users can book services with real-time status tracking
- **Admin Dashboard**: Admins can view all bookings and assign providers
- **Status Management**: Bookings show "Awaiting provider assignment" until assigned
- **Reviews & Ratings**: Users can rate and review completed services
- **Responsive Design**: Mobile and tablet friendly UI
- **API Documentation**: Swagger documentation at `/api-docs`

## 🛠️ Tech Stack

### Backend
- Node.js with Express.js
- MySQL (via XAMPP)
- JWT Authentication
- Swagger for API documentation

### Frontend
- React.js with Hooks
- React Router for navigation
- Tailwind CSS for styling
- React Hook Form for form validation
- Axios for API calls
- Context API for state management

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL (XAMPP recommended)
- npm or yarn

## 🔧 Installation & Setup

### 1. Database Setup

1. Start XAMPP and ensure MySQL is running
2. Open phpMyAdmin (http://localhost/phpmyadmin)
3. Import the schema from `backend/database/schema.sql` or run it in MySQL command line

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run dev
```

The backend will run on http://localhost:5000
API documentation available at http://localhost:5000/api-docs

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

The frontend will run on http://localhost:3000

## 🔐 Default Admin Credentials

After running the database schema:
- **Email**: `admin@allinone.com`
- **Password**: `admin123`

**⚠️ Important**: Change the admin password after first login!

## 📁 Project Structure

```
AllinOneServices/
├── backend/
│   ├── config/          # Configuration files
│   ├── controllers/     # Route controllers
│   ├── database/        # Database schema
│   ├── middlewares/     # Auth, validation, error handling
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── utils/           # Utility functions
│   └── server.js        # Entry point
│
├── frontend/
│   ├── public/          # Static files
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── config/      # App configuration
│   │   ├── context/     # React Context
│   │   ├── pages/       # Page components
│   │   └── services/    # API service layer
│   └── package.json
│
└── README.md
```

## 🎯 Configuration

### Changing Portal Name

The portal name "AllinOne Services" is configured in:

**Backend**: `backend/config/app.js`
```javascript
appName: process.env.APP_NAME || 'AllinOne Services'
```

**Frontend**: `frontend/src/config/app.js`
```javascript
export const APP_CONFIG = {
  name: 'AllinOne Services',
  // ...
};
```

To change it, update these files or set the `APP_NAME` environment variable in the backend `.env` file.

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile

### Services
- `GET /api/services` - Get all services
- `GET /api/services/:id` - Get service by ID
- `POST /api/services` - Create service (Provider only)
- `PUT /api/services/:id` - Update service (Provider only)
- `DELETE /api/services/:id` - Delete service (Provider only)

### Bookings
- `POST /api/bookings` - Create booking (Customer only)
- `GET /api/bookings/my-bookings` - Get my bookings (Customer only)
- `GET /api/bookings/all` - Get all bookings (Admin only)
- `PATCH /api/bookings/:id/assign-provider` - Assign provider (Admin only)
- `PATCH /api/bookings/:id/status` - Update booking status

### Service Providers
- `POST /api/service-providers/profile` - Create profile (Provider only)
- `GET /api/service-providers/profile` - Get profile (Provider only)
- `PUT /api/service-providers/profile` - Update profile (Provider only)

### Reviews
- `POST /api/reviews` - Create review (Customer only)
- `GET /api/reviews/service/:service_id` - Get reviews for service

See full API documentation at http://localhost:5000/api-docs

## 🔄 User Flow

1. **Registration**: Users register as customer, provider, or admin
2. **Provider Onboarding**: Providers create their profile and list services
3. **Service Browsing**: Customers browse and search for services
4. **Booking**: Customers book a service (status: pending)
5. **Admin Assignment**: Admin assigns a provider to the booking
6. **Status Update**: Booking status changes to "assigned"
7. **Completion**: Provider/Admin marks booking as completed
8. **Review**: Customer can review the completed service

## 🎨 Features in Detail

### Booking Status Flow
- **Pending**: Initial status after booking, awaiting provider assignment
- **Assigned**: Admin has assigned a provider
- **Completed**: Service has been completed
- **Cancelled**: Booking was cancelled

### Responsive Design
- Mobile-first approach with Tailwind CSS
- Responsive grid layouts
- Touch-friendly buttons and forms
- Optimized for tablets and mobile devices

## 🧪 Testing

To test the application:

1. Register as a customer and browse services
2. Register as a provider and create a profile
3. Login as admin and assign providers to bookings
4. Test the booking flow end-to-end

## 📝 Environment Variables

### Backend (.env)
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=allinone_services
JWT_SECRET=your_secret_key
APP_NAME=AllinOne Services
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env - optional)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 🐛 Troubleshooting

### Database Connection Issues
- Ensure XAMPP MySQL is running
- Check database credentials in `.env`
- Verify database exists: `allinone_services`

### CORS Issues
- Ensure `FRONTEND_URL` in backend `.env` matches your frontend URL
- Check that backend CORS middleware is configured correctly

### Authentication Issues
- Clear browser localStorage
- Verify JWT_SECRET is set in backend `.env`
- Check token expiration settings

## 📞 Support

For issues or questions, please open an issue on the repository.

---

**Built with ❤️ for AllinOne Services**

