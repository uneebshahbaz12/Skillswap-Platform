const express = require('express');
const router = express.Router();
const { sql, poolPromise } = require('../config/db');
const authenticateToken = require('../middleware/auth');


router.post('/', authenticateToken, async (req, res) => {
  const { skill_name, skill_info } = req.body;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('skill_name', sql.VarChar, skill_name)
      .input('skill_info', sql.VarChar, skill_info)
      .query(`
        INSERT INTO skills (skill_name, skill_info)
        VALUES (@skill_name, @skill_info);
        SELECT SCOPE_IDENTITY() AS skillId;
      `);
    res.status(201).json({ message: "Skill added", skillId: result.recordset[0].skillId });
  } catch (error) {
    res.status(500).json({ message: "Error adding skill", error: error.message });
  }
});


router.get('/', authenticateToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM skills');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ message: "Error fetching skills", error: error.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('skillId', sql.Int, id)
      .query('SELECT * FROM skills WHERE skillId = @skillId');
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Skill not found" });
    }
    res.json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ message: "Error fetching skill", error: error.message });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { skill_name, skill_info } = req.body;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('skillId', sql.Int, id)
      .input('skill_name', sql.VarChar, skill_name)
      .input('skill_info', sql.VarChar, skill_info)
      .query(`
        UPDATE skills
        SET skill_name = @skill_name,
            skill_info = @skill_info
        WHERE skillId = @skillId
      `);
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Skill not found" });
    }
    res.json({ message: "Skill updated" });
  } catch (error) {
    res.status(500).json({ message: "Error updating skill", error: error.message });
  }
});


router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('skillId', sql.Int, id)
      .query('DELETE FROM skills WHERE skillId = @skillId');
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Skill not found" });
    }
    res.json({ message: "Skill deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting skill", error: error.message });
  }
});

module.exports = router;

