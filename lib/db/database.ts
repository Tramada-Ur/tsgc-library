import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('tsgc_library.db');

export function initDatabase() {
    db.execSync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS books (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      pcs_total INTEGER NOT NULL DEFAULT 0,
      pcs_borrowed INTEGER NOT NULL DEFAULT 0,
      image_uri TEXT,
      added_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS borrowers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      image_uri TEXT,
      book_id TEXT NOT NULL,
      book_title TEXT NOT NULL,
      issued_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      condition_on_collection TEXT NOT NULL DEFAULT 'Good',
      condition_on_return TEXT,
      returned_at TEXT,
      email_sent INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (book_id) REFERENCES books(id)
    );
  `);
}

export { db };