const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'evoting.db');
const db = new sqlite3.Database(dbPath);

module.exports = {
  query: (text, params = []) => {
    return new Promise((resolve, reject) => {
      // Replace ,  etc with ?
      let sql = text;
      for (let i = 1; i <= 10; i++) {
          sql = sql.replace(new RegExp('\\$' + i, 'g'), '?');
      }

      const trimmedSql = sql.trim().toUpperCase();
      if (trimmedSql.startsWith('SELECT')) {
        db.all(sql, params, (err, rows) => {
          if (err) reject(err);
          else resolve({ rows });
        });
      } else if (trimmedSql.startsWith('INSERT') || trimmedSql.startsWith('UPDATE') || trimmedSql.startsWith('DELETE') || trimmedSql.startsWith('PATCH')) {
        db.run(sql, params, function(err) {
          if (err) reject(err);
          else resolve({ rows: [], lastID: this.lastID, changes: this.changes });
        });
      } else if (trimmedSql.startsWith('BEGIN')) {
          db.run('BEGIN TRANSACTION', (err) => { if(err) reject(err); else resolve(); });
      } else if (trimmedSql.startsWith('COMMIT')) {
          db.run('COMMIT', (err) => { if(err) reject(err); else resolve(); });
      } else if (trimmedSql.startsWith('ROLLBACK')) {
          db.run('ROLLBACK', (err) => { if(err) reject(err); else resolve(); });
      } else {
          // Default to all
          db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve({ rows });
          });
      }
    });
  },
  pool: {
      connect: () => ({
          query: (text, params = []) => module.exports.query(text, params),
          release: () => {}
      })
  }
};
