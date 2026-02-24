const express = require('express');
const db = require('../db');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { clearCache } = require('../services/feedService');

const router = express.Router();

// All admin routes require authentication + admin role
router.use(authMiddleware);
router.use(adminMiddleware);

// GET /api/admin/sources
router.get('/sources', (req, res) => {
    try {
        const sources = db.getSources().sort((a, b) => {
            if (a.sector < b.sector) return -1;
            if (a.sector > b.sector) return 1;
            return a.name.localeCompare(b.name);
        });
        res.json(sources);
    } catch (err) {
        console.error('Admin sources fetch error:', err);
        res.status(500).json({ error: 'Failed to fetch sources.' });
    }
});

// POST /api/admin/sources
router.post('/sources', (req, res) => {
    try {
        const { name, url, sector } = req.body;

        if (!name || !url || !sector) {
            return res.status(400).json({ error: 'Name, URL, and sector are required.' });
        }

        const existing = db.findSourceByUrl(url);
        if (existing) {
            return res.status(409).json({ error: 'Source with this URL already exists.' });
        }

        const source = db.createSource(name, url, sector);
        clearCache();

        res.status(201).json({
            ...source,
            message: 'Source added successfully.',
        });
    } catch (err) {
        console.error('Admin source create error:', err);
        res.status(500).json({ error: 'Failed to add source.' });
    }
});

// PUT /api/admin/sources/:id/toggle
router.put('/sources/:id/toggle', (req, res) => {
    try {
        const source = db.toggleSource(parseInt(req.params.id));
        if (!source) {
            return res.status(404).json({ error: 'Source not found.' });
        }
        clearCache();
        res.json({
            message: `Source ${source.active ? 'activated' : 'deactivated'}.`,
            active: source.active,
        });
    } catch (err) {
        console.error('Admin source toggle error:', err);
        res.status(500).json({ error: 'Failed to toggle source.' });
    }
});

// DELETE /api/admin/sources/:id
router.delete('/sources/:id', (req, res) => {
    try {
        const deleted = db.deleteSource(parseInt(req.params.id));
        if (!deleted) {
            return res.status(404).json({ error: 'Source not found.' });
        }
        clearCache();
        res.json({ message: 'Source deleted successfully.' });
    } catch (err) {
        console.error('Admin source delete error:', err);
        res.status(500).json({ error: 'Failed to delete source.' });
    }
});

// GET /api/admin/stats
router.get('/stats', (req, res) => {
    try {
        res.json({
            totalUsers: db.countUsers(),
            totalSources: db.countSources(),
            activeSources: db.countActiveSources(),
            totalBookmarks: db.countBookmarks(),
        });
    } catch (err) {
        console.error('Admin stats error:', err);
        res.status(500).json({ error: 'Failed to fetch stats.' });
    }
});

module.exports = router;
