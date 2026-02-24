const express = require('express');
const { getTrendingTopics } = require('../services/trendingService');

const router = express.Router();

// GET /api/trending
router.get('/', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 15;
        const trending = await getTrendingTopics(limit);
        res.json(trending);
    } catch (err) {
        console.error('Trending fetch error:', err);
        res.status(500).json({ error: 'Failed to fetch trending topics.', topics: [] });
    }
});

module.exports = router;
