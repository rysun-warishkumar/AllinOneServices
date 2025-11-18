# Database Setup

## Initial Setup

1. Import `schema.sql` to create the database and all tables
2. The schema includes a default admin user:
   - Email: `admin@allinone.com`
   - Password: `admin123`

## Fix Admin Password

If you're having trouble logging in with the admin account:

1. **Option 1: Run the fix script**
   ```sql
   -- Import fix_admin_password.sql in phpMyAdmin or run in MySQL
   ```

2. **Option 2: Generate a new hash**
   ```bash
   cd backend
   node utils/generateAdminHash.js
   ```
   Then update the hash in the database:
   ```sql
   UPDATE users 
   SET password_hash = '<generated_hash>' 
   WHERE email = 'admin@allinone.com';
   ```

3. **Option 3: Create a new admin user**
   ```sql
   INSERT INTO users (name, email, password_hash, user_type) 
   VALUES ('Admin User', 'admin@allinone.com', '<generated_hash>', 'admin');
   ```

## Verify Database Connection

Make sure your `.env` file has the correct database credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=allinone_services
DB_PORT=3306
```

