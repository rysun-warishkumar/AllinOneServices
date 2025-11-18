// Utility script to generate admin password hash
// Run with: node utils/generateAdminHash.js

const bcrypt = require('bcryptjs');

const password = 'admin123';
const hash = bcrypt.hashSync(password, 10);

console.log('Password:', password);
console.log('Hash:', hash);
console.log('\nCopy this hash to database/schema.sql');

