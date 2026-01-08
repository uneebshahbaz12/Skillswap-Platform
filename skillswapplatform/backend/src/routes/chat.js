const express = require('express');
const router = express.Router();
const { sql, poolPromise } = require('../config/db');
const authenticateToken = require('../middleware/auth');


router.post('/matches/:matchId/chat', authenticateToken, async (req, res) => {
  const { matchId } = req.params;
  const { senderId, userMessage } = req.body;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('matchId', sql.Int, matchId)
      .input('senderId', sql.Int, senderId)
      .input('userMessage', sql.VarChar, userMessage)
      .query(`
        INSERT INTO chat (matchId, senderId, userMessage)
        VALUES (@matchId, @senderId, @userMessage);
        SELECT SCOPE_IDENTITY() AS chatId;
      `);
    res.status(201).json({ message: "Message sent", chatId: result.recordset[0].chatId });
  } catch (error) {
    res.status(500).json({ message: "Error sending message", error: error.message });
  }
});


router.get('/matches/:matchId/chat', authenticateToken, async (req, res) => {
  const { matchId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('matchId', sql.Int, matchId)
      .query(`
        SELECT c.chatId, c.senderId, u.Display_name AS senderName, c.userMessage, c.timestamp
        FROM chat c
        INNER JOIN users u ON c.senderId = u.userId
        WHERE c.matchId = @matchId
        ORDER BY c.timestamp ASC
      `);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ message: "Error fetching chat history", error: error.message });
  }
});


router.put('/:messageId', authenticateToken, async (req, res) => {
  const { messageId } = req.params;
  const { userMessage } = req.body;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('chatId', sql.Int, messageId)
      .input('userMessage', sql.VarChar, userMessage)
      .query(`
        UPDATE chat
        SET userMessage = @userMessage
        WHERE chatId = @chatId
      `);
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Message not found" });
    }
    res.json({ message: "Message updated" });
  } catch (error) {
    res.status(500).json({ message: "Error updating message", error: error.message });
  }
});


router.delete('/:messageId', authenticateToken, async (req, res) => {
  const { messageId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('chatId', sql.Int, messageId)
      .query('DELETE FROM chat WHERE chatId = @chatId');
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Message not found" });
    }
    res.json({ message: "Message deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting message", error: error.message });
  }
});

module.exports = router;