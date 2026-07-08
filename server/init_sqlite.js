const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'evoting.db');
const db = new sqlite3.Database(dbPath);

db.serialize(async () => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    student_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'student',
    department TEXT,
    year_level TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS elections (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    status TEXT DEFAULT 'upcoming',
    eligibility_rules TEXT,
    created_by TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS candidates (
    id TEXT PRIMARY KEY,
    election_id TEXT NOT NULL,
    name TEXT NOT NULL,
    position TEXT NOT NULL,
    manifesto TEXT,
    photo_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (election_id) REFERENCES elections(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS votes (
    id TEXT PRIMARY KEY,
    election_id TEXT NOT NULL,
    candidate_id TEXT NOT NULL,
    anonymous_token TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (election_id) REFERENCES elections(id),
    FOREIGN KEY (candidate_id) REFERENCES candidates(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS voter_log (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    election_id TEXT NOT NULL,
    voted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (election_id) REFERENCES elections(id),
    UNIQUE(user_id, election_id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action_type TEXT NOT NULL,
    performer_id TEXT,
    target_id TEXT,
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);

  // Seed Data
  const passHash = await bcrypt.hash('password123', 10);

  db.run(`INSERT OR IGNORE INTO users (id, student_id, name, email, password_hash, role) VALUES
    ('1', 'ADM001', 'Admin User', 'admin@university.edu', '${passHash}', 'election_admin'),
    ('2', 'STU001', 'Valerie Mensah', 'valerie@university.edu', '${passHash}', 'student'),
    ('3', 'STU002', 'Kwame Asante', 'kwame@university.edu', '${passHash}', 'student')
  `);

  db.run(`INSERT OR IGNORE INTO elections (id, title, description, start_date, end_date, status, created_by) VALUES
    ('e1', 'Student Council 2026', 'Annual Election', '2026-01-01', '2026-12-31', 'active', '1')
  `);

  db.run(`INSERT OR IGNORE INTO candidates (id, election_id, name, position, manifesto) VALUES
    ('c1', 'e1', 'James Otieno', 'President', 'Fighting for you'),
    ('c2', 'e1', 'Grace Nkrumah', 'President', 'Academic excellence')
  `);

  console.log('SQLite database initialized and seeded');
});
