# Database Setup Guide

## Overview

This directory contains SQL scripts for setting up and managing the AllinOne Services database.

## File Structure

### Core Files

- **`schema.sql`** - Complete database schema for fresh installations
  - Contains all tables, indexes, and foreign keys
  - Includes default admin user
  - Use this for new database setups

- **`migrations.sql`** - Incremental database changes for existing databases
  - Safe to run multiple times (includes existence checks)
  - Use this to update existing databases to the latest schema
  - All migrations are idempotent (won't cause errors if re-run)

### Data Files

- **`insert_categories_and_services.sql`** - Initial categories and services data
  - Run after schema.sql for initial data seeding

- **`dummy_data.sql`** - Test data for development
  - Includes sample users, providers, services, and bookings
  - Use for testing and development only

### Utility Files

- **`fix_admin_password.sql`** - Reset admin password
  - Updates admin password hash to 'admin123'
  - Use if you're having login issues

- **`verify_location_data.sql`** - Verification queries
  - Useful for checking provider location data

- **`update_provider_locations.sql`** - Location data migration
  - Updates provider locations to Indian cities
  - Use if you have old location data

## Quick Start

### For Fresh Installation

1. **Create the database:**
   ```sql
   -- Run schema.sql in MySQL/phpMyAdmin
   source backend/database/schema.sql;
   ```

2. **Add initial data (optional):**
   ```sql
   -- Add categories and services
   source backend/database/insert_categories_and_services.sql;
   
   -- Add test data (development only)
   source backend/database/dummy_data.sql;
   ```

### For Existing Database

1. **Run migrations:**
   ```sql
   -- This will update your database to the latest schema
   source backend/database/migrations.sql;
   ```

2. **Verify the update:**
   ```sql
   -- Check if all tables exist
   SHOW TABLES;
   ```

## Default Admin Credentials

- **Email:** `admin@allinone.com`
- **Password:** `admin123`

**⚠️ Important:** Change the admin password after first login!

## Database Configuration

Make sure your `.env` file has the correct database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=allinone_services
DB_PORT=3306
```

## Troubleshooting

### Admin Login Issues

If you can't login with the admin account:

1. **Option 1: Run the fix script**
   ```sql
   source backend/database/fix_admin_password.sql;
   ```

2. **Option 2: Generate a new hash**
   ```bash
   cd backend
   node -e "const bcrypt = require('bcryptjs'); console.log(bcrypt.hashSync('admin123', 10));"
   ```
   Then update the hash in the database:
   ```sql
   UPDATE users 
   SET password_hash = '<generated_hash>' 
   WHERE email = 'admin@allinone.com';
   ```

### Migration Errors

If you encounter errors when running migrations:

1. Check if the database exists:
   ```sql
   SHOW DATABASES LIKE 'allinone_services';
   ```

2. Verify you're using the correct database:
   ```sql
   USE allinone_services;
   ```

3. Check for existing tables:
   ```sql
   SHOW TABLES;
   ```

4. The migrations.sql file includes existence checks, so it's safe to re-run if needed.

## Database Schema Overview

### Core Tables
- `users` - User accounts (customers, providers, admins)
- `service_providers` - Provider profiles
- `services` - Service listings
- `categories` - Service categories
- `bookings` - Service bookings
- `reviews` - Customer reviews

### Extended Features
- `wallets` & `wallet_transactions` - Customer wallet system
- `coupons` & `coupon_usage` - Discount coupon system
- `notifications` - User notifications
- `booking_items` - Multi-service booking support
- `booking_extra_charges` - Additional charges for bookings
- `home_gallery_images` - Home page gallery management

## Notes

- All SQL files use `utf8mb4` character set for full Unicode support
- Foreign keys use `ON DELETE CASCADE` or `ON DELETE SET NULL` as appropriate
- All tables include `created_at` and `updated_at` timestamps where applicable
- Indexes are created for frequently queried columns
