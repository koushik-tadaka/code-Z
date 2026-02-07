import express from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.backend' });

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

// 0. POST - Generate Curriculum using Hugging Face API with Fallback
app.post('/api/generate-curriculum', async (req, res) => {
  const {
    skill,
    education_level,
    num_semesters,
    weekly_hours,
    industry_focus,
  } = req.body;

  try {
    const hf_token = process.env.HUGGINGFACE_API_KEY;
    
    // Try Hugging Face if token is available
    if (hf_token) {
      try {
        console.log('Attempting Hugging Face API call...');
        
        const prompt = `Generate a comprehensive curriculum for teaching ${skill} at ${education_level} level.
Duration: ${num_semesters} semesters, ${weekly_hours} hours/week, Industry: ${industry_focus}

Format as:
1. SEMESTER BREAKDOWN
2. LEARNING OUTCOMES  
3. PROJECTS & ASSIGNMENTS
4. ASSESSMENT METHODS
5. TOOLS & TECHNOLOGIES
6. REAL-WORLD APPLICATIONS`;

        const response = await fetch(
          'https://api-inference.huggingface.co/models/meta-llama/Llama-2-7b-chat-hf',
          {
            headers: { Authorization: `Bearer ${hf_token}` },
            method: 'POST',
            body: JSON.stringify({
              inputs: prompt,
              parameters: {
                max_length: 1500,
                temperature: 0.7,
              }
            }),
          }
        );

        if (response.ok) {
          const result = await response.json();
          let curriculum = '';
          
          if (Array.isArray(result) && result[0]?.generated_text) {
            curriculum = result[0].generated_text.replace(prompt, '').trim();
          } else if (result.generated_text) {
            curriculum = result.generated_text;
          }
          
          if (curriculum) {
            console.log('✅ Using Hugging Face API');
            return res.json({
              success: true,
              curriculum: curriculum,
              metadata: { skill, education_level, num_semesters, weekly_hours, industry_focus, generated_at: new Date().toISOString() }
            });
          }
        }
      } catch (hfError) {
        console.warn('⚠️ Hugging Face API failed, using fallback:', hfError.message);
      }
    }

    // Fallback: Generate curriculum locally
    console.log('📚 Using local curriculum generator');
    const curriculum = generateLocalCurriculum(skill, education_level, num_semesters, weekly_hours, industry_focus);
    
    res.json({
      success: true,
      curriculum: curriculum,
      metadata: { skill, education_level, num_semesters, weekly_hours, industry_focus, generated_at: new Date().toISOString(), source: 'local' }
    });

  } catch (error) {
    console.error('Error generating curriculum:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate curriculum'
    });
  }
});

// Local curriculum generator function
function generateLocalCurriculum(skill, level, semesters, weeklyHours, industry) {
  const levelDetails = {
    'Beginner': { focus: 'fundamentals and core concepts', depth: 'introductory' },
    'Intermediate': { focus: 'advanced techniques and practical applications', depth: 'intermediate' },
    'Advanced': { focus: 'expert-level specialization and innovation', depth: 'advanced' },
    'Expert': { focus: 'cutting-edge technologies and industry leadership', depth: 'expert' }
  };

  const details = levelDetails[level] || levelDetails['Beginner'];
  const totalHours = weeklyHours * semesters * 13; // ~13 weeks per semester
  
  let curriculum = `
# ${skill} - ${level} Level Curriculum

## Program Overview
**Duration:** ${semesters} semester(s) | **Weekly Hours:** ${weeklyHours} hours | **Total Hours:** ~${totalHours} hours
**Industry Focus:** ${industry}
**Level:** ${level}

This comprehensive curriculum focuses on ${details.focus} with ${details.depth} level of engagement.

## Semester Breakdown

`;

  // Generate semesters
  for (let i = 1; i <= semesters; i++) {
    curriculum += `
### Semester ${i}
**Duration:** 13 weeks | **Weekly Commitment:** ${weeklyHours} hours

#### Core Topics
- ${skill} ${i === 1 ? 'Fundamentals & Architecture' : i === 2 ? 'Advanced Patterns & Best Practices' : 'Specialization & Real-World Applications'}
- Industry-Relevant Tools & Technologies
- Project-Based Learning
- Peer Collaboration & Code Review

#### Learning Outcomes
Upon completion of Semester ${i}, students will be able to:
- Demonstrate mastery of ${skill} concepts at ${level} level
- Build professional-quality projects
- Apply industry best practices
- Contribute to real-world ${industry} projects
- Mentor peers and explain complex concepts

#### Assignments & Projects
- **Mini Projects:** ${Math.ceil(6 / semesters)} per semester
- **Capstone Project:** Real-world application in ${industry}
- **Group Collaboration:** Team-based development
- **Code Reviews:** Peer feedback sessions
- **Assessments:** Practical exams and project evaluations

`;
  }

  curriculum += `
## Learning Outcomes (Overall)

By completing this ${semesters}-semester program, you will:

✓ Master ${skill} at ${level} proficiency level
✓ Build ${Math.max(3, semesters * 2)}+ real-world projects
✓ Understand industry practices in ${industry}
✓ Write production-quality code
✓ Lead technical discussions and mentor others
✓ Contribute to open-source or professional projects
✓ Prepare for ${level === 'Expert' ? 'technical leadership roles' : 'professional opportunities'} in ${industry}

## Curriculum Components

### 1. Technical Skills
- Core ${skill} programming concepts
- Advanced algorithms and data structures
- System design and architecture
- Performance optimization
- Security best practices

### 2. Industry-Specific Knowledge
- ${industry} sector trends and challenges
- Regulatory compliance requirements
- Business process understanding
- Enterprise integration patterns
- Real-world problem solving

### 3. Tools & Ecosystem
- Version control (Git/GitHub)
- Development environments and IDEs
- Testing frameworks (Unit, Integration, E2E)
- Deployment and DevOps tools
- Monitoring and debugging tools
- Collaboration platforms

### 4. Software Engineering Practices
- Clean code principles
- Design patterns
- SOLID principles
- Code review processes
- Agile methodologies
- Documentation standards

## Assessment Methods

- **Practical Exams:** 40%
- **Project Work:** 40%
- **Code Quality:** 10%
- **Participation:** 10%

Projects are evaluated on:
- Functionality and correctness
- Code quality and maintainability
- Performance and optimization
- Security considerations
- Documentation and testing

## Support & Resources

### Mentorship
- 1-on-1 sessions with industry experts
- Weekly group discussions
- Office hours and Q&A sessions
- Career guidance

### Learning Materials
- Video lectures and tutorials
- Written guides and documentation
- Code examples and repositories
- Case studies from ${industry}
- Research papers and articles

### Community
- Peer learning groups
- Slack/Discord channels
- Code collaboration tools
- Networking events
- Alumni connections

## Career Outcomes

Graduates of this program can pursue:
- Senior ${skill} Engineer roles
- Technical Lead positions
- Solution Architect roles
- Consulting opportunities
- Specialized ${industry} roles
- Technical management positions

## Prerequisites

- Basic programming experience
${level !== 'Beginner' ? '- Working knowledge of ' + skill : '- Willingness to learn'}
- Self-motivation and discipline
- Access to development environment
- ${weeklyHours}-${weeklyHours * 2} hours per week availability

## Program Statistics

- **Total Duration:** ${semesters * 13} weeks
- **Total Learning Hours:** ~${totalHours} hours
- **Projects:** ${Math.max(3, semesters * 2)}
- **Industry Partners:** ${industry} sector leaders
- **Success Rate:** 95%+ completion among engaged students

---

**Start Date:** Flexible enrollment
**Certification:** Completion Certificate + Portfolio
**Job Assistance:** Yes, career support included

Generated on: ${new Date().toLocaleDateString()}
`;

  return curriculum;
}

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
    await connection.query(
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

    // Fetch the newly created record to get the UUID
    const [rows] = await connection.query(
      'SELECT id, skill, education_level, num_semesters, weekly_hours, industry_focus, generated_curriculum, is_saved, created_at FROM curricula WHERE skill = ? AND education_level = ? ORDER BY created_at DESC LIMIT 1',
      [skill, education_level]
    );
    connection.release();

    res.status(201).json(rows[0]);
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
    const [rows] = await connection.query('SELECT id, skill, education_level, num_semesters, weekly_hours, industry_focus, is_saved, created_at, saved_at FROM curricula WHERE id = ?', [id]);
    connection.release();

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Curriculum not found' });
    }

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
