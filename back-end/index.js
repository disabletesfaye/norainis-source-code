const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const employeeRoutes = require('./routes/employees');
const locationRoutes = require('./routes/locations');
const attendanceRoutes = require('./routes/attendance');
const leaveRoutes = require('./routes/leaves');
const performanceRoutes = require('./routes/performance');
const dashboardRoutes = require('./routes/dashboard');
const path = require('path');

const app = express();

const PORT = 5000;

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' })); // handle base64 images
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/api', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});