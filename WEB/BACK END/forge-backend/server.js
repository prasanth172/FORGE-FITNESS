require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');
const seedAdmin = require('./config/seed');
const { startExpiryReminderJob } = require('./config/expiryReminders');

const app = express();

// ===== Connect to MongoDB =====
connectDB().then(() => {
  seedAdmin(); // creates the first admin account if none exists
  startExpiryReminderJob(); // daily cron for membership expiry reminders
});

// ===== Security & Parsing Middleware =====
app.use(helmet());
app.use(express.json());

// CORS - allow requests from your hosted frontend
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:3000',
  'http://127.0.0.1:5500', // common Live Server port for local testing
  'http://localhost:5500'
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(morgan('dev'));

// Rate limiting to prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  message: { success: false, message: 'Too many requests, please try again later.' }
});
app.use('/api', limiter);

// ===== Routes =====
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/members', require('./routes/memberRoutes'));
app.use('/api/attendance', require('./routes/attendanceRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/trainers', require('./routes/trainerRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/contact', require('./routes/contactRoutes'));

// Health check (useful for Render/Railway to verify the server is alive)
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Forge Fitness API is running.', timestamp: new Date().toISOString() });
});

app.get('/', (req, res) => {
  res.json({ message: 'Forge Fitness Backend API. See /api/health for status.' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Forge Fitness API running on port ${PORT}`);
});
