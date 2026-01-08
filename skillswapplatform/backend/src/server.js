const express = require('express');
const { connectDB } = require('./config/db');
const userRoutes = require('./routes/users');
const authenticateToken = require('./middleware/auth');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();
require('dotenv').config();
console.log('JWT_SECRET:', process.env.JWT_SECRET);

// Enable CORS
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Rate limiting for login endpoint
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login requests per window
  message: (req, res) => {
    return {
      message: 'Too many login attempts from this IP, please try again after 15 minutes'
    };
  }
});
app.use('/api/users/login', loginLimiter);

connectDB()
  .then(() => {
    console.log('Database connection initialized');
  })
  .catch(err => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });

app.get('/', (req, res) => {
  console.log('Received request at /');
  res.send('Server is working!');
});

app.use('/api/users', require('./routes/users')); 
app.use('/api/skills', authenticateToken, require('./routes/skills')); 
app.use('/api/userskills', authenticateToken, require('./routes/userskills')); 
app.use('/api/matches', authenticateToken, require('./routes/matches')); 
app.use('/api/ratings', authenticateToken, require('./routes/ratings')); 
app.use('/api/chat', authenticateToken, require('./routes/chat'));
app.use('/api/badges', authenticateToken, require('./routes/badges')); 
app.use('/api/achievements', authenticateToken, require('./routes/achievements')); 

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});