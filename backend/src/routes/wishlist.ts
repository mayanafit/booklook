import { Router } from 'express'
import db, { type WishlistRow } from '../db.js'

const router = Router()

const parseRow = (row: WishlistRow) => ({
    id: row.id,
    visitorId: row.visitor_id,
    bookId: row.book_id,
    title: row.title,
    authors: row.authors ? JSON.parse(row.authors) : [],
    imageUrl: row.image_url,
    description: row.description,
    addedAt: row.added_at,
})

router.get('/:visitorId', (req, res) => {
    const { visitorId } = req.params
    const stmt = db.prepare('SELECT * FROM wishlist WHERE visitor_id = ? ORDER BY added_at DESC')
    const rows = stmt.all(visitorId) as WishlistRow[]
    const items = rows.map(parseRow)
    res.json({ visitorId, items })
})

router.post('/', (req, res) => {
    const { visitorId, bookId, title, authors, imageUrl, description } = req.body

    if (!visitorId || !bookId || !title) {
        return res.status(400).json({ error: 'visitorId, bookId, and title are required' })
    }

    try {
        const stmt = db.prepare(
            `INSERT INTO wishlist (visitor_id, book_id, title, authors, image_url, description, added_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        stmt.run(
            visitorId,
            bookId,
            title,
            authors ? JSON.stringify(authors) : null,
            imageUrl || null,
            description || null,
            new Date().toISOString()
        )

        return res.status(201).json({ success: true })
    } catch (error: unknown) {
        if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
            return res.status(409).json({ error: 'Book already in wishlist' })
        }

        console.error('Wishlist insert failed:', error)
        return res.status(500).json({ error: 'Could not save wishlist item' })
    }
})

router.delete('/:visitorId/:bookId', (req, res) => {
    const { visitorId, bookId } = req.params
    const stmt = db.prepare('DELETE FROM wishlist WHERE visitor_id = ? AND book_id = ?')
    const result = stmt.run(visitorId, bookId)

    if (result.changes === 0) {
        return res.status(404).json({ error: 'Wishlist item not found' })
    }

    return res.status(200).json({ success: true })
})

export default router
