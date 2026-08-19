const fs = require("fs");
const path = require("path");
const initSqlJs = require("sql.js");

class SQLiteStore {
  constructor({ dbPath }) {
    this.dbPath = dbPath;
    this.SQL = null;
    this.db = null;
  }

  async init() {
    const SQL = await initSqlJs({
      locateFile: (file) => path.join(process.cwd(), "node_modules", "sql.js", "dist", file)
    });
    this.SQL = SQL;

    const dbBuffer = fs.existsSync(this.dbPath) ? fs.readFileSync(this.dbPath) : null;
    this.db = dbBuffer ? new SQL.Database(dbBuffer) : new SQL.Database();

    this.migrate();
    this.persist();
  }

  migrate() {
    this.db.run(`
      CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        startTime INTEGER NOT NULL,
        endTime INTEGER,
        jumpCount INTEGER DEFAULT 0,
        maxJump REAL DEFAULT 0,
        averageJump REAL DEFAULT 0,
        fatigue REAL DEFAULT 0,
        batteryStart INTEGER DEFAULT 100,
        batteryEnd INTEGER DEFAULT 100
      );

      CREATE TABLE IF NOT EXISTS jumps (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sessionId INTEGER NOT NULL,
        timestamp INTEGER NOT NULL,
        height REAL NOT NULL,
        airtime REAL NOT NULL,
        jumpType TEXT,
        battery INTEGER,
        FOREIGN KEY (sessionId) REFERENCES sessions(id)
      );
    `);
  }

  persist() {
    const data = this.db.export();
    fs.writeFileSync(this.dbPath, Buffer.from(data));
  }

  execute(sql, params = {}) {
    this.db.run(sql, params);
    this.persist();
  }

  queryAll(sql, params = {}) {
    const statement = this.db.prepare(sql, params);
    const rows = [];
    while (statement.step()) {
      rows.push(statement.getAsObject());
    }
    statement.free();
    return rows;
  }

  queryOne(sql, params = {}) {
    return this.queryAll(sql, params)[0] || null;
  }

  close() {
    if (this.db) {
      this.persist();
      this.db.close();
    }
  }
}

module.exports = {
  SQLiteStore
};
