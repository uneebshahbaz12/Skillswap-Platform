const express = require('express');
const router = express.Router();
const { sql, poolPromise } = require('../config/db');
const authenticateToken = require('../middleware/auth');

router.post('/', authenticateToken, async (req, res) => {
  const { userId, skillId, skill_type, skill_level } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('userId', sql.Int, userId)
      .input('skillId', sql.Int, skillId)
      .input('skill_type', sql.VarChar, skill_type)
      .input('skill_level', sql.Decimal(2,1), skill_level)
      .query(`
        INSERT INTO UserSkills (userId, skillId, skill_type, skill_level)
        VALUES (@userId, @skillId, @skill_type, @skill_level)
      `);
    res.status(201).json({ message: "UserSkill added" });
  } catch (error) {
    res.status(500).json({ message: "Error adding UserSkill", error: error.message });
  }
});


router.get('/', authenticateToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM UserSkills');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ message: "Error fetching UserSkills", error: error.message });
  }
});


router.get('/users/:userId/skills', authenticateToken, async (req, res) => {
  const { userId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .query(`
        SELECT us.skillId, s.skill_name, us.skill_type, us.skill_level
        FROM UserSkills us
        INNER JOIN skills s ON us.skillId = s.skillId
        WHERE us.userId = @userId
      `);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ message: "Error fetching user's skills", error: error.message });
  }
});


router.put('/:userId/:skillId', authenticateToken, async (req, res) => {
  const { userId, skillId } = req.params;
  const { skill_type, skill_level } = req.body;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .input('skillId', sql.Int, skillId)
      .input('skill_type', sql.VarChar, skill_type)
      .input('skill_level', sql.Decimal(2,1), skill_level)
      .query(`
        UPDATE UserSkills
        SET skill_type = @skill_type,
            skill_level = @skill_level
        WHERE userId = @userId AND skillId = @skillId
      `);
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "UserSkill not found" });
    }
    res.json({ message: "UserSkill updated" });
  } catch (error) {
    res.status(500).json({ message: "Error updating UserSkill", error: error.message });
  }
});


router.delete('/:userId/:skillId', authenticateToken, async (req, res) => {
  const { userId, skillId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .input('skillId', sql.Int, skillId)
      .query('DELETE FROM UserSkills WHERE userId = @userId AND skillId = @skillId');
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "UserSkill not found" });
    }
    res.json({ message: "UserSkill deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting UserSkill", error: error.message });
  }
});

module.exports = router;