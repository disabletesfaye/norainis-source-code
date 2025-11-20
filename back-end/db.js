const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'employee_management_v1',
});

connection.connect(err => {
  if (err) throw err;
  console.log('✅ MySQL connected');
});

module.exports = connection;
