const express = require('express');
const router = express.Router();
const { sql, poolPromise } = require('../config/db');
const authenticateToken = require('../middleware/auth');


router.post('/matches/:matchId/ratings', authenticateToken, async (req, res) => {
  const { matchId } = req.params;
  const { raterId, ratedUserId, skillId, rating, comments } = req.body;
  try {
    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);
    await transaction.begin();
    try {
      const ratingResult = await transaction.request()
        .input('matchId', sql.Int, matchId)
        .input('raterId', sql.Int, raterId)
        .input('ratedUserId', sql.Int, ratedUserId)
        .input('skillId', sql.Int, skillId)
        .query(`
          INSERT INTO ratings (matchId, raterId, ratedUserId, skillId)
          VALUES (@matchId, @raterId, @ratedUserId, @skillId);
          SELECT SCOPE_IDENTITY() AS ratingId;
        `);
      const ratingId = ratingResult.recordset[0].ratingId;
      await transaction.request()
        .input('ratingId', sql.Int, ratingId)
        .input('rating', sql.Decimal(2,1), rating)
        .input('comments', sql.VarChar, comments)
        .query(`
          INSERT INTO rating_details (ratingId, rating, comments)
          VALUES (@ratingId, @rating, @comments)
        `);
      await transaction.commit();
      res.status(201).json({ message: "Rating submitted", ratingId });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (error) {
    res.status(500).json({ message: "Error submitting rating", error: error.message });
  }
});


router.get('/', authenticateToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .query(`
        SELECT r.*, rd.rating, rd.comments
        FROM ratings r
        INNER JOIN rating_details rd ON r.ratingId = rd.ratingId
      `);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ message: "Error fetching ratings", error: error.message });
  }
});


router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('ratingId', sql.Int, id)
      .query(`
        SELECT r.*, rd.rating, rd.comments
        FROM ratings r
        INNER JOIN rating_details rd ON r.ratingId = rd.ratingId
        WHERE r.ratingId = @ratingId
      `);
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Rating not found" });
    }
    res.json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ message: "Error fetching rating", error: error.message });
  }
});


router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { rating, comments } = req.body;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('ratingId', sql.Int, id)
      .input('rating', sql.Decimal(2,1), rating)
      .input('comments', sql.VarChar, comments)
      .query(`
        UPDATE rating_details
        SET rating = @rating,
            comments = @comments
        WHERE ratingId = @ratingId
      `);
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Rating not found" });
    }
    res.json({ message: "Rating updated" });
  } catch (error) {
    res.status(500).json({ message: "Error updating rating", error: error.message });
  }
});


router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);
    await transaction.begin();
    try {
      await transaction.request()
        .input('ratingId', sql.Int, id)
        .query('DELETE FROM rating_details WHERE ratingId = @ratingId');
      const result = await transaction.request()
        .input('ratingId', sql.Int, id)
        .query('DELETE FROM ratings WHERE ratingId = @ratingId');
      if (result.rowsAffected[0] === 0) {
        await transaction.rollback();
        return res.status(404).json({ message: "Rating not found" });
      }
      await transaction.commit();
      res.json({ message: "Rating deleted" });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (error) {
    res.status(500).json({ message: "Error deleting rating", error: error.message });
  }
});


router.get('/users/:userId/ratings', authenticateToken, async (req, res) => {
  const { userId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .query(`
        SELECT r.ratingId, r.raterId, u.Display_name AS raterName, s.skill_name, rd.rating, rd.comments
        FROM ratings r
        INNER JOIN rating_details rd ON r.ratingId = rd.ratingId
        INNER JOIN users u ON r.raterId = u.userId
        INNER JOIN skills s ON r.skillId = s.skillId
        WHERE r.ratedUserId = @userId
      `);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ message: "Error fetching user's ratings", error: error.message });
  }
});

module.exports = router;