const express = require('express');
const router = express.Router();
const { sql, poolPromise } = require('../config/db');
const authenticateToken = require('../middleware/auth');


router.post('/', authenticateToken, async (req, res) => {
  const { badgeName, badgeDescription } = req.body;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('badgeName', sql.VarChar, badgeName)
      .input('badgeDescription', sql.VarChar, badgeDescription)
      .query(`
        INSERT INTO badges (badgeName, badgeDescription)
        VALUES (@badgeName, @badgeDescription);
        SELECT SCOPE_IDENTITY() AS badgeId;
      `);
    res.status(201).json({ message: "Badge added", badgeId: result.recordset[0].badgeId });
  } catch (error) {
    res.status(500).json({ message: "Error adding badge", error: error.message });
  }
});


router.get('/', authenticateToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM badges');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ message: "Error fetching badges", error: error.message });
  }
});


router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('badgeId', sql.Int, id)
      .query('SELECT * FROM badges WHERE badgeId = @badgeId');
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Badge not found" });
    }
    res.json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ message: "Error fetching badge", error: error.message });
  }
});


router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { badgeName, badgeDescription } = req.body;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('badgeId', sql.Int, id)
      .input('badgeName', sql.VarChar, badgeName)
      .input('badgeDescription', sql.VarChar, badgeDescription)
      .query(`
        UPDATE badges
        SET badgeName = @badgeName,
            badgeDescription = @badgeDescription
        WHERE badgeId = @badgeId
      `);
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Badge not found" });
    }
    res.json({ message: "Badge updated" });
  } catch (error) {
    res.status(500).json({ message: "Error updating badge", error: error.message });
  }
});


router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('badgeId', sql.Int, id)
      .query('DELETE FROM badges WHERE badgeId = @badgeId');
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Badge not found" });
    }
    res.json({ message: "Badge deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting badge", error: error.message });
  }
});

module.exports = router;