const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

/* ==========================
      CORS CONFIG
========================== */
app.use(
  cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
    exposedHeaders: ['Content-Length', 'X-Foo'],
    optionsSuccessStatus: 200,
  })
);

/* ==========================
      MIDDLEWARE
========================== */
app.use(express.json());

// Debug middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

/* ==========================
      ROUTES
========================== */

// Auth Routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// Committee Routes
const committeeRoutes = require('./routes/committeeRoutes');
app.use('/api/committee', committeeRoutes);

// Registration Routes
const registrationRoutes = require('./routes/registrationRoutes');
app.use('/api/registration', registrationRoutes);

// Navbar Routes
const navbarRoutes = require('./routes/navbarRoutes');
app.use('/api/navbar', navbarRoutes);

// Speaker Routes
const speakerRoutes = require('./routes/speakerRoutes');
app.use('/api/speakers', speakerRoutes);

// Hero Routes
const heroRoutes = require('./routes/heroRoutes');
app.use('/api/hero', heroRoutes);

// Dashboard Routes
const dashboardRoutes = require('./routes/dashboardRoutes');
app.use('/api/dashboard', dashboardRoutes);

// Meeting Routes
const meetingRoutes = require('./routes/meetingRoutes');
app.use('/api/meetings', meetingRoutes);

// Announcements Routes
const announcementRoutes = require('./routes/announcementRoutes');
app.use('/api/announcements', announcementRoutes);

// Important Dates Routes
const importantDatesRoutes = require('./routes/importantDatesRoutes');
app.use('/api/important-dates', importantDatesRoutes);

// FAQ Routes
const faqRoutes = require('./routes/faqRoutes');
app.use('/api/faqs', faqRoutes);

// Footer Routes
const footerRoutes = require('./routes/footerRoutes');
app.use('/api/footer', footerRoutes);

// Carousel Routes
const carouselRoutes = require('./routes/carouselRoutes');
app.use('/api/carousel', carouselRoutes);

// Header Brand Routes
const headerBrandRoutes = require('./routes/headerBrandRoutes');
app.use('/api/header-brand', headerBrandRoutes);

// About Page Routes
const aboutRoutes = require('./routes/aboutRoutes');
app.use('/api/about', aboutRoutes);

// Paper Page Routes
const paperRoutes = require('./routes/paperRoutes');
app.use('/api/paper', paperRoutes);

// Test CORS route
app.get('/api/test-cors', (req, res) => {
  console.log('CORS test route hit!');
  res.status(200).json({ message: 'CORS test successful!' });
});

/* ==========================
      MONGO DB CONNECTION
========================== */
mongoose.set('strictQuery', true);
console.log('Connecting to Mongo URI:', process.env.MONGO_URI);

mongoose
  .connect(process.env.MONGO_URI, {
    ssl: true,
    tls: true,
    tlsAllowInvalidCertificates: true,
    retryWrites: true,
    w: 'majority',
  })
  .then(() => {
    console.log('✅ MongoDB connected');
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Server started on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    if (err.name === 'MongooseServerSelectionError') {
      console.error('Please check if your IP address is whitelisted in MongoDB Atlas');
      console.error('Visit: https://www.mongodb.com/docs/atlas/security-whitelist/');
    }
    process.exit(1);
  });

/* ==========================
      ERROR HANDLING
========================== */
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

/* ==========================
      TEST ROUTE
========================== */
app.get('/', (req, res) => {
  res.send('✅ Backend server running');
});
