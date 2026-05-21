import Database from 'better-sqlite3'
import fs from 'fs'
import path from 'path'

const dataDir = path.resolve(process.cwd(), 'data')
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
}

const dbPath = path.join(dataDir, 'wishlist.sqlite')
const db = new Database(dbPath)

db.pragma('journal_mode = WAL')
db.exec(`
CREATE TABLE IF NOT EXISTS wishlist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visitor_id TEXT NOT NULL,
  book_id TEXT NOT NULL,
  title TEXT NOT NULL,
  authors TEXT,
  image_url TEXT,
  description TEXT,
  added_at TEXT NOT NULL,
  UNIQUE(visitor_id, book_id)
);
`)

export interface WishlistRow {
    id: number
    visitor_id: string
    book_id: string
    title: string
    authors: string | null
    image_url: string | null
    description: string | null
    added_at: string
}

export default db
