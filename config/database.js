const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to SQLite database file - NO PASSWORD NEEDED!
const db = new sqlite3.Database(path.join(__dirname, '../complaints.db'), (err) => {
    if (err) {
        console.error('❌ Database connection failed:', err.message);
    } else {
        console.log('✅ Connected to SQLite database (no password)');
        initializeDatabase();
    }
});

// Initialize database with tables
function initializeDatabase() {
    db.serialize(() => {
        // Create categories table
        db.run(`
            CREATE TABLE IF NOT EXISTS categories (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create complaints table
        db.run(`
            CREATE TABLE IF NOT EXISTS complaints (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                complaint_id TEXT UNIQUE NOT NULL,
                category_id INTEGER,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                location TEXT NOT NULL,
                full_name TEXT NOT NULL,
                email TEXT,
                phone TEXT,
                status TEXT CHECK(status IN ('Pending', 'In Progress', 'Resolved', 'Closed')) DEFAULT 'Pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
            )
        `);

        // Insert default categories if empty
        db.get('SELECT COUNT(*) as count FROM categories', (err, row) => {
            if (!err && row.count === 0) {
                const categories = [
                    ['Street Light Faults', 'Issues related to street lighting'],
                    ['Garbage Collection', 'Problems with garbage collection and disposal'],
                    ['Water Supply', 'Water-related issues and complaints'],
                    ['Road Damage', 'Road repairs and maintenance issues'],
                    ['Drainage Problems', 'Drainage and sewage issues'],
                    ['Noise Pollution', 'Noise complaints'],
                    ['Other', 'Other community issues']
                ];
                
                const stmt = db.prepare('INSERT INTO categories (name, description) VALUES (?, ?)');
                categories.forEach(category => {
                    stmt.run(category);
                });
                stmt.finalize();
                console.log('✅ Default categories inserted');
            }
        });
        
        console.log('✅ Database tables are ready');
    });
}

// Convert to promise-based for compatibility
db.execute = function(sql, params = []) {
    return new Promise((resolve, reject) => {
        if (sql.trim().toUpperCase().startsWith('SELECT')) {
            this.all(sql, params, (err, rows) => {
                if (err) reject(err);
                else resolve([rows]);
            });
        } else {
            this.run(sql, params, function(err) {
                if (err) reject(err);
                else resolve([{ insertId: this.lastID, affectedRows: this.changes }]);
            });
        }
    });
};

// Add query method
db.query = function(sql, params = []) {
    return new Promise((resolve, reject) => {
        this.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
};

module.exports = db;