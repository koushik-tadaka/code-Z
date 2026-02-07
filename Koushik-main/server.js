const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Veda@2631',
  database: process.env.DB_NAME || 'curriculum_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test Database Connection
pool.getConnection()
  .then(connection => {
    console.log('✅ MySQL Database Connected Successfully!');
    connection.release();
  })
  .catch(err => {
    console.error('❌ Database Connection Error:', err.message);
  });

// ==================== API ENDPOINTS ====================

// 1. GET - Fetch All Saved Curricula
app.get('/api/saved-curricula', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT * FROM curricula WHERE is_saved = true ORDER BY saved_at DESC'
    );
    connection.release();
    res.json(rows);
  } catch (error) {
    console.error('Error fetching saved curricula:', error);
    res.status(500).json({ error: 'Failed to fetch saved curricula' });
  }
});

// 2. GET - Fetch Recent Activity (Unsaved)
app.get('/api/recent-activity', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT * FROM curricula WHERE is_saved = false AND is_recent_activity = true ORDER BY created_at DESC'
    );
    connection.release();
    res.json(rows);
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    res.status(500).json({ error: 'Failed to fetch recent activity' });
  }
});

// 3. POST - Create New Curriculum (Unsaved)
app.post('/api/curricula', async (req, res) => {
  const {
    skill,
    education_level,
    num_semesters,
    weekly_hours,
    industry_focus,
    generated_curriculum,
  } = req.body;

  try {
    const connection = await pool.getConnection();
    const [result] = await connection.query(
      'INSERT INTO curricula (skill, education_level, num_semesters, weekly_hours, industry_focus, generated_curriculum, is_saved, is_recent_activity) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        skill,
        education_level,
        num_semesters,
        weekly_hours,
        industry_focus,
        JSON.stringify(generated_curriculum),
        false,
        true,
      ]
    );
    connection.release();

    res.status(201).json({
      id: result.insertId,
      skill,
      education_level,
      num_semesters,
      weekly_hours,
      industry_focus,
      generated_curriculum,
      is_saved: false,
      created_at: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error creating curriculum:', error);
    res.status(500).json({ error: 'Failed to create curriculum' });
  }
});

// 4. PUT - Save Curriculum (Mark as Saved)
app.put('/api/curricula/:id/save', async (req, res) => {
  const { id } = req.params;

  try {
    const connection = await pool.getConnection();
    await connection.query(
      'UPDATE curricula SET is_saved = true, is_recent_activity = false, saved_at = NOW(), updated_at = NOW() WHERE id = ?',
      [id]
    );

    // Fetch updated record
    const [rows] = await connection.query('SELECT * FROM curricula WHERE id = ?', [id]);
    connection.release();

    res.json(rows[0]);
  } catch (error) {
    console.error('Error saving curriculum:', error);
    res.status(500).json({ error: 'Failed to save curriculum' });
  }
});

// 5. DELETE - Delete Curriculum
app.delete('/api/curricula/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const connection = await pool.getConnection();
    await connection.query('DELETE FROM curricula WHERE id = ?', [id]);
    connection.release();

    res.json({ message: 'Curriculum deleted successfully' });
  } catch (error) {
    console.error('Error deleting curriculum:', error);
    res.status(500).json({ error: 'Failed to delete curriculum' });
  }
});

// 6. GET - Fetch Single Curriculum
app.get('/api/curricula/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT * FROM curricula WHERE id = ?', [id]);
    connection.release();

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Curriculum not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching curriculum:', error);
    res.status(500).json({ error: 'Failed to fetch curriculum' });
  }
});

// 7. GET - Statistics
app.get('/api/statistics', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [totalResult] = await connection.query('SELECT COUNT(*) as total FROM curricula');
    const [savedResult] = await connection.query('SELECT COUNT(*) as saved FROM curricula WHERE is_saved = true');
    const [unsavedResult] = await connection.query('SELECT COUNT(*) as unsaved FROM curricula WHERE is_saved = false');
    connection.release();

    res.json({
      total: totalResult[0].total,
      saved: savedResult[0].saved,
      unsaved: unsavedResult[0].unsaved,
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// ==================== ERROR HANDLING ====================

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Database: curriculum_db`);
  console.log(`👤 User: root`);
});
