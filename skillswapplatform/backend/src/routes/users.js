const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { sql, poolPromise } = require('../config/db');
const authenticateToken = require('../middleware/auth');
const { body, validationResult } = require('express-validator'); // Add express-validator
const { 
    getAllUsers, 
    getUserById, 
    getUsersBySkill, 
    getUsersByAverageRating, 
    getUsersByMatchCount, 
    getUsersByPopularity, 
    getUsersBySkillAndRating 
} = require('../queries/skillswap');

router.get('/top-rated', async (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 10;
  console.log('Top-rated route - Received limit:', req.query.limit, 'Parsed limit:', limit);
  try {
    const users = await getUsersByAverageRating(limit);
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

router.get('/', authenticateToken, async (req, res) => {
  try {
    const users = await getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching users', error: err.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('userId', sql.Int, id)
      .query('SELECT * FROM users WHERE userId = @userId');
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ message: "Error fetching user", error: error.message });
  }
});

router.put('/:id', authenticateToken, [
  body('Display_name').trim().notEmpty().withMessage('Display name is required'),
  body('user_email').isEmail().withMessage('Valid email is required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const { Display_name, full_name, user_password, user_email, user_bio } = req.body;
  try {
    const pool = await poolPromise;
    let query = `
      UPDATE users
      SET Display_name = @Display_name,
          full_name = @full_name,
          user_email = @user_email,
          user_bio = @user_bio
    `;
    const request = pool.request()
      .input('userId', sql.Int, id)
      .input('Display_name', sql.VarChar, Display_name)
      .input('full_name', sql.VarChar, full_name)
      .input('user_email', sql.VarChar, user_email)
      .input('user_bio', sql.VarChar, user_bio);

    if (user_password) {
      const hashedPassword = await bcrypt.hash(user_password, 10);
      query += `, user_password = @user_password`;
      request.input('user_password', sql.VarChar, hashedPassword);
    }

    query += ` WHERE userId = @userId`;
    const result = await request.query(query);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ message: "User updated" });
  } catch (error) {
    res.status(500).json({ message: "Error updating user", error: error.message });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('userId', sql.Int, id)
      .query('DELETE FROM users WHERE userId = @userId');
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ message: "User deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting user", error: error.message });
  }
});

router.post('/login', [
  body('user_email').isEmail().withMessage('Valid email is required'),
  body('user_password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { user_email, user_password } = req.body;

  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('user_email', sql.VarChar, user_email)
      .query(`
        SELECT userId, Display_name, user_email, user_password 
        FROM users 
        WHERE user_email = @user_email
      `);

    if (result.recordset.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = result.recordset[0];
    const isMatch = await bcrypt.compare(user_password, user.user_password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { userId: user.userId, email: user.user_email }, 
      process.env.JWT_SECRET,                         
      { expiresIn: '1h' }                            
    );

    res.json({ message: 'Login successful', token, user: { userId: user.userId, Display_name: user.Display_name, user_email: user.user_email } });
  } catch (error) {
    res.status(500).json({ message: 'Error during login', error: error.message });
  }
});

router.post('/', [
  body('Display_name').trim().notEmpty().withMessage('Display name is required'),
  body('user_email').isEmail().withMessage('Valid email is required'),
  body('user_password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { Display_name, full_name, user_password, user_email, user_bio } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(user_password, 10);
    const pool = await poolPromise;
    const result = await pool.request()
      .input('Display_name', sql.VarChar, Display_name)
      .input('full_name', sql.VarChar, full_name)
      .input('user_password', sql.VarChar, hashedPassword)
      .input('user_email', sql.VarChar, user_email)
      .input('user_bio', sql.VarChar, user_bio)
      .query(`
        INSERT INTO users (Display_name, full_name, user_password, user_email, user_bio)
        VALUES (@Display_name, @full_name, @user_password, @user_email, @user_bio);
        SELECT SCOPE_IDENTITY() AS userId;
      `);
    const userId = result.recordset[0].userId;
    const token = jwt.sign(
      { userId, email: user_email },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    res.status(201).json({ message: "User added", userId, token });
  } catch (error) {
    res.status(500).json({ message: "Error adding user", error: error.message });
  }
});

router.get('/skill/:skillId', authenticateToken, async (req, res) => {
  try {
    const users = await getUsersBySkill(req.params.skillId);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching users by skill', error: err.message });
  }
});

router.get('/top-rated', async (req, res) => {
  console.log('Reached /api/users/top-rated');
  try {
    const limit = parseInt(req.query.limit, 10) || 10;
    console.log('Top-rated route - Received limit:', req.query.limit, 'Parsed limit:', limit);
    if (isNaN(limit) || limit <= 0) {
      return res.status(400).json({ message: "Invalid limit. Must be a positive number." });
    }
    const users = await getUsersByAverageRating(limit);
    res.json(users);
  } catch (err) {
    console.error('Top-rated route error:', err.message);
    res.status(500).json({ message: "Error fetching top-rated users", error: err.message });
  }
});

router.get('/top-matches', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const users = await getUsersByMatchCount(limit);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching users by matches', error: err.message });
  }
});

router.get('/popular', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const users = await getUsersByPopularity(limit);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching popular users', error: err.message });
  }
});

router.get('/skill/:skillId/rating', authenticateToken, async (req, res) => {
  try {
    const minRating = parseFloat(req.query.minRating) || 3.0;
    const users = await getUsersBySkillAndRating(req.params.skillId, minRating);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching users by skill and rating', error: err.message });
  }
});

module.exports = router;