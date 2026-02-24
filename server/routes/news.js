const express = require('express');
const { getFilteredArticles } = require('../services/feedService');

const router = express.Router();

// GET /api/news
router.get('/', async (req, res) => {
    try {
        const { sector, search, page = 1, limit = 20 } = req.query;
        const result = await getFilteredArticles({
            sector,
            search,
            page: parseInt(page),
            limit: parseInt(limit),
        });
        res.json(result);
    } catch (err) {
        console.error('News fetch error:', err);
        res.status(500).json({ error: 'Failed to fetch news.', articles: [], total: 0 });
    }
});

module.exports = router;
