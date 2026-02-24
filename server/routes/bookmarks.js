const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// All bookmark routes require authentication
router.use(authMiddleware);

// GET /api/bookmarks
router.get('/', (req, res) => {
    try {
        const bookmarks = db.getUserBookmarks(req.user.id);
        res.json(bookmarks);
    } catch (err) {
        console.error('Bookmarks fetch error:', err);
        res.status(500).json({ error: 'Failed to fetch bookmarks.' });
    }
});

// POST /api/bookmarks
router.post('/', (req, res) => {
    try {
        const { title, summary, url, source, image, sector, publishedAt } = req.body;

        if (!title || !url) {
            return res.status(400).json({ error: 'Title and URL are required.' });
        }

        const existing = db.findBookmark(req.user.id, url);
        if (existing) {
            return res.status(409).json({ error: 'Article already bookmarked.' });
        }

        const bookmark = db.createBookmark(req.user.id, {
            title, summary, url, source, image, sector, publishedAt
        });

        res.status(201).json({
            id: bookmark.id,
            message: 'Article bookmarked.',
        });
    } catch (err) {
        console.error('Bookmark create error:', err);
        res.status(500).json({ error: 'Failed to bookmark article.' });
    }
});

// DELETE /api/bookmarks/:id
router.delete('/:id', (req, res) => {
    try {
        const deleted = db.deleteBookmark(parseInt(req.params.id), req.user.id);

        if (!deleted) {
            return res.status(404).json({ error: 'Bookmark not found.' });
        }

        res.json({ message: 'Bookmark removed.' });
    } catch (err) {
        console.error('Bookmark delete error:', err);
        res.status(500).json({ error: 'Failed to remove bookmark.' });
    }
});

module.exports = router;
