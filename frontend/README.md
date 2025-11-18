# AllinOne Services - Frontend

React frontend for the AllinOne Services marketplace platform.

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables (optional):**
   Create a `.env` file in the frontend directory:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

   The app will open at http://localhost:3000

4. **Build for production:**
   ```bash
   npm run build
   ```

## Features

- **User Authentication**: Login and registration for customers, providers, and admins
- **Service Browsing**: Browse and search services by category
- **Booking Management**: Create bookings and track their status
- **Provider Dashboard**: Manage services and profile
- **Admin Dashboard**: Assign providers to bookings and manage the platform
- **Responsive Design**: Mobile and tablet friendly with Tailwind CSS

## Project Structure

```
frontend/
├── public/          # Static files
├── src/
│   ├── components/  # Reusable components
│   ├── config/      # App configuration
│   ├── context/     # React Context (Auth)
│   ├── pages/       # Page components
│   ├── services/    # API service layer
│   ├── App.js       # Main app component
│   └── index.js     # Entry point
└── package.json
```

## Configuration

To change the portal name, edit `src/config/app.js`:

```javascript
export const APP_CONFIG = {
  name: 'AllinOne Services',  // Change this
  // ...
};
```

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

