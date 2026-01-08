const express = require('express');
const router = express.Router();
const { sql, poolPromise } = require('../config/db');
const authenticateToken = require('../middleware/auth');


router.post('/', authenticateToken, async (req, res) => {
  const { userId1, userId2, teachSkillId1, learnSkillId1, teachSkillId2, learnSkillId2, matchStatus, dateOfMatch } = req.body;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('userId1', sql.Int, userId1)
      .input('userId2', sql.Int, userId2)
      .input('teachSkillId1', sql.Int, teachSkillId1)
      .input('learnSkillId1', sql.Int, learnSkillId1)
      .input('teachSkillId2', sql.Int, teachSkillId2)
      .input('learnSkillId2', sql.Int, learnSkillId2)
      .input('matchStatus', sql.VarChar, matchStatus)
      .input('dateOfMatch', sql.Date, dateOfMatch || new Date())
      .query(`
        INSERT INTO matches (userId1, teachSkillId1, learnSkillId1, userId2, teachSkillId2, learnSkillId2, matchStatus, dateOfMatch)
        VALUES (@userId1, @teachSkillId1, @learnSkillId1, @userId2, @teachSkillId2, @learnSkillId2, @matchStatus, @dateOfMatch);
        SELECT SCOPE_IDENTITY() AS matchId;
      `);
    res.status(201).json({ message: "Match created", matchId: result.recordset[0].matchId });
  } catch (error) {
    res.status(500).json({ message: "Error creating match", error: error.message });
  }
});


router.get('/', authenticateToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM matches');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ message: "Error fetching matches", error: error.message });
  }
});


router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('matchId', sql.Int, id)
      .query('SELECT * FROM matches WHERE matchId = @matchId');
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Match not found" });
    }
    res.json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ message: "Error fetching match", error: error.message });
  }
});


router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { matchStatus } = req.body;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('matchId', sql.Int, id)
      .input('matchStatus', sql.VarChar, matchStatus)
      .query(`
        UPDATE matches
        SET matchStatus = @matchStatus
        WHERE matchId = @matchId
      `);
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Match not found" });
    }
    res.json({ message: "Match updated" });
  } catch (error) {
    res.status(500).json({ message: "Error updating match", error: error.message });
  }
});


router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('matchId', sql.Int, id)
      .query('DELETE FROM matches WHERE matchId = @matchId');
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Match not found" });
    }
    res.json({ message: "Match deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting match", error: error.message });
  }
});


router.get('/users/:userId/matches', authenticateToken, async (req, res) => {
  const { userId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .query(`
        SELECT m.matchId, 
               CASE WHEN m.userId1 = @userId THEN u2.Display_name ELSE u1.Display_name END AS partnerName,
               CASE WHEN m.userId1 = @userId THEN s_learn1.skill_name ELSE s_learn2.skill_name END AS skillToLearn,
               CASE WHEN m.userId1 = @userId THEN s_teach1.skill_name ELSE s_teach2.skill_name END AS skillToTeach,
               m.matchStatus
        FROM matches m
        INNER JOIN users u1 ON m.userId1 = u1.userId
        INNER JOIN users u2 ON m.userId2 = u2.userId
        INNER JOIN skills s_teach1 ON m.teachSkillId1 = s_teach1.skillId
        INNER JOIN skills s_learn1 ON m.learnSkillId1 = s_learn1.skillId
        INNER JOIN skills s_teach2 ON m.teachSkillId2 = s_teach2.skillId
        INNER JOIN skills s_learn2 ON m.learnSkillId2 = s_learn2.skillId
        WHERE m.userId1 = @userId OR m.userId2 = @userId
      `);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ message: "Error fetching user's matches", error: error.message });
  }
});


router.get('/users/:userId/potential-matches', authenticateToken, async (req, res) => {
  const { userId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .query(`
        SELECT u.userId, u.Display_name
        FROM users u
        INNER JOIN UserSkills us_teach ON u.userId = us_teach.userId
        INNER JOIN UserSkills us_learn ON us_teach.skillId = us_learn.skillId
        WHERE us_teach.userId != @userId
          AND us_learn.userId = @userId
          AND NOT EXISTS (
            SELECT 1 FROM matches m
            WHERE (m.userId1 = @userId AND m.userId2 = u.userId)
               OR (m.userId2 = @userId AND m.userId1 = u.userId)
          )
      `);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ message: "Error fetching potential matches", error: error.message });
  }
});

module.exports = router;