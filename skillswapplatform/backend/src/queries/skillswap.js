const { sql, poolPromise } = require('../config/db');

async function getAllUsers() {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .query('SELECT * FROM users');
        return result.recordset;
    } catch (err) {
        console.error('Error fetching users:', err);
        throw err;
    }
}


async function getUserById(userId) {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('userId', sql.Int, userId)
            .query('SELECT * FROM users WHERE userId = @userId');
        return result.recordset[0];
    } catch (err) {
        console.error('Error fetching user:', err);
        throw err;
    }
}


async function getUsersBySkill(skillId) {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('skillId', sql.Int, skillId)
            .query(`
                SELECT u.userId, u.Display_name, u.full_name, u.user_email, u.user_bio, s.skill_name
                FROM users u
                INNER JOIN UserSkills us ON u.userId = us.userId
                INNER JOIN skills s ON us.skillId = s.skillId
                WHERE us.skillId = @skillId
                ORDER BY u.Display_name
            `);
        return result.recordset;
    } catch (err) {
        console.error('Error fetching users by skill:', err);
        throw err;
    }
}


async function getUsersByAverageRating(limit = 10) {
    try {
      const pool = await poolPromise;
      console.log('getUsersByAverageRating - Input limit:', limit, typeof limit);
      const result = await pool.request()
        .input('limit', sql.Int, limit) // MUST be 'limit', not 'userId'
        .query(`
          SELECT 
            u.userId, 
            u.Display_name, 
            u.full_name, 
            u.user_email, 
            u.user_bio,
            AVG(CAST(rd.rating AS FLOAT)) AS avgRating,
            COUNT(r.ratingId) AS ratingCount
          FROM users u
          LEFT JOIN ratings r ON u.userId = r.ratedUserId
          LEFT JOIN rating_details rd ON r.ratingId = rd.ratingId
          GROUP BY u.userId, u.Display_name, u.full_name, u.user_email, u.user_bio
          ORDER BY avgRating DESC, ratingCount DESC
          OFFSET 0 ROWS FETCH NEXT @limit ROWS ONLY
        `);
      console.log('Query result:', result.recordset);
      return result.recordset;
    } catch (err) {
      console.error('Error in getUsersByAverageRating:', err);
      throw err;
    }
  }


async function getUsersByMatchCount(limit = 10) {
    try {
        const pool = await poolPromise;
        console.log('limit:', limit);
        const result = await pool.request()
            .input('limit', sql.Int, limit)
            .query(`
                SELECT 
                    u.userId, 
                    u.Display_name, 
                    u.full_name, 
                    u.user_email, 
                    u.user_bio,
                    COUNT(m.matchId) AS matchCount
                FROM users u
                LEFT JOIN (
                    SELECT userId1 AS userId, matchId FROM matches
                    UNION ALL
                    SELECT userId2 AS userId, matchId FROM matches
                ) m ON u.userId = m.userId
                GROUP BY u.userId, u.Display_name, u.full_name, u.user_email, u.user_bio
                ORDER BY matchCount DESC
                OFFSET 0 ROWS FETCH NEXT @limit ROWS ONLY
            `);
        return result.recordset;
    } catch (err) {
        console.error('Error fetching users by match count:', err);
        throw err;
    }
}


async function getUsersByPopularity(limit = 10) {
    try {
        const pool = await poolPromise;
        console.log('limit:', limit);
        const result = await pool.request()
            .input('limit', sql.Int, limit)
            .query(`
                SELECT 
                    u.userId, 
                    u.Display_name, 
                    u.full_name, 
                    u.user_email, 
                    u.user_bio,
                    COUNT(r.ratingId) AS interactionCount
                FROM users u
                LEFT JOIN ratings r ON u.userId = r.ratedUserId
                GROUP BY u.userId, u.Display_name, u.full_name, u.user_email, u.user_bio
                ORDER BY interactionCount DESC
                OFFSET 0 ROWS FETCH NEXT @limit ROWS ONLY
            `);
        return result.recordset;
    } catch (err) {
        console.error('Error fetching users by popularity:', err);
        throw err;
    }
}


async function getUsersBySkillAndRating(skillId, minRating = 3.0) {
    try {
      const pool = await poolPromise;
      console.log('skillId:', skillId, 'minRating:', minRating);
      const result = await pool.request()
        .input('skillId', sql.Int, skillId)
        .input('minRating', sql.Float, minRating)
        .query(`
          SELECT 
            u.userId, 
            u.Display_name, 
            u.full_name, 
            u.user_email, 
            u.user_bio,
            AVG(CAST(rd.rating AS FLOAT)) AS avgRating
          FROM users u
          INNER JOIN UserSkills us ON u.userId = us.userId
          LEFT JOIN ratings r ON u.userId = r.ratedUserId
          LEFT JOIN rating_details rd ON r.ratingId = rd.ratingId
          WHERE us.skillId = @skillId
          GROUP BY u.userId, u.Display_name, u.full_name, u.user_email, u.user_bio
          HAVING AVG(CAST(rd.rating AS FLOAT)) >= @minRating OR AVG(rd.rating) IS NULL
          ORDER BY avgRating DESC
        `);
      console.log('Result:', result.recordset);
      return result.recordset;
    } catch (err) {
      console.error('Error fetching users by skill and rating:', err);
      throw err;
    }
  }

module.exports = {
    getAllUsers,
    getUserById,
    getUsersBySkill,
    getUsersByAverageRating,
    getUsersByMatchCount,
    getUsersByPopularity,
    getUsersBySkillAndRating
};