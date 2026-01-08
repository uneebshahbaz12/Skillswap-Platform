const express = require('express');
const router = express.Router();
const { sql, poolPromise } = require('../config/db');
const authenticateToken = require('../middleware/auth');


router.post('/users/:userId/achievements', authenticateToken, async (req, res) => {
  const { userId } = req.params;
  const { badgeId } = req.body;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .input('badgeId', sql.Int, badgeId)
      .input('dateOfAchievement', sql.Date, new Date())
      .query(`
        INSERT INTO achievements (userId, badgeId, dateOfAchievement)
        VALUES (@userId, @badgeId, @dateOfAchievement);
        SELECT SCOPE_IDENTITY() AS achievementId;
      `);
    res.status(201).json({ message: "Achievement added", achievementId: result.recordset[0].achievementId });
  } catch (error) {
    res.status(500).json({ message: "Error adding achievement", error: error.message });
  }
});


router.get('/', authenticateToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .query(`
        SELECT a.achievementId, a.userId, u.Display_name, a.badgeId, b.badgeName, a.dateOfAchievement
        FROM achievements a
        INNER JOIN users u ON a.userId = u.userId
        INNER JOIN badges b ON a.badgeId = b.badgeId
      `);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ message: "Error fetching achievements", error: error.message });
  }
});


router.get('/users/:userId/achievements', authenticateToken, async (req, res) => {
  const { userId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .query(`
        SELECT a.achievementId, b.badgeName, a.dateOfAchievement
        FROM achievements a
        INNER JOIN badges b ON a.badgeId = b.badgeId
        WHERE a.userId = @userId
      `);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ message: "Error fetching user's achievements", error: error.message });
  }
});


router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('achievementId', sql.Int, id)
      .query('DELETE FROM achievements WHERE achievementId = @achievementId');
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Achievement not found" });
    }
    res.json({ message: "Achievement deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting achievement", error: error.message });
  }
});

module.exports = router;