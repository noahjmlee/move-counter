const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dataDirectory = path.join(__dirname, 'data');
const databasePath = path.join(dataDirectory, 'hunts.sqlite');

let db;

function saveDatabase() {
    const data = db.export();

    fs.writeFileSync(databasePath, Buffer.from(data));
}

async function initializeDatabase() {
    const SQL = await initSqlJs();

    if (!fs.existsSync(dataDirectory)) {
        fs.mkdirSync(dataDirectory, { recursive: true });
    }

    if (fs.existsSync(databasePath)) {
        const file = fs.readFileSync(databasePath);
        db = new SQL.Database(file);
    } else {
        db = new SQL.Database();
    }

    // Create the hunts table
    db.run(`
        CREATE TABLE IF NOT EXISTS hunts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            total_moves INTEGER NOT NULL DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Add missing columns to existing databases
    const columns = [
        ['move1', 'TEXT'],
        ['move1pp', 'INTEGER'],
        ['move2', 'TEXT'],
        ['move2pp', 'INTEGER'],
        ['move3', 'TEXT'],
        ['move3pp', 'INTEGER'],
        ['move4', 'TEXT'],
        ['move4pp', 'INTEGER'],

        // Current remaining PP
        ['move1pp_current', 'INTEGER'],
        ['move2pp_current', 'INTEGER'],
        ['move3pp_current', 'INTEGER'],
        ['move4pp_current', 'INTEGER'],
    ];

    const existingColumns = db
        .exec('PRAGMA table_info(hunts)')[0]
        .values.map((column) => column[1]);

    for (const [column, type] of columns) {
        if (!existingColumns.includes(column)) {
            db.run(`ALTER TABLE hunts ADD COLUMN ${column} ${type}`);
        }
    }

    saveDatabase();

    console.log('SQLite database initialized!');
}

function getDatabase() {
    return db;
}

module.exports = {
    initializeDatabase,
    saveDatabase,
    getDatabase,
};
