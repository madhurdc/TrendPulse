const RssParser = require('rss-parser');
const NodeCache = require('node-cache');
const db = require('../db');

const parser = new RssParser({
    timeout: 10000,
    headers: {
        'User-Agent': 'TrendPulse News Aggregator/1.0',
    },
    customFields: {
        item: [
            ['media:content', 'mediaContent'],
            ['media:thumbnail', 'mediaThumbnail'],
        ],
    },
});

// Cache articles for 10 minutes
const cache = new NodeCache({ stdTTL: 600, checkperiod: 120 });

function extractImage(item) {
    if (item.mediaContent && item.mediaContent.$) {
        return item.mediaContent.$.url;
    }
    if (item.mediaThumbnail && item.mediaThumbnail.$) {
        return item.mediaThumbnail.$.url;
    }
    if (item.enclosure && item.enclosure.url && item.enclosure.type && item.enclosure.type.startsWith('image')) {
        return item.enclosure.url;
    }
    // Try to extract from content
    if (item['content:encoded'] || item.content) {
        const content = item['content:encoded'] || item.content;
        const match = content.match(/<img[^>]+src=["']([^"']+)["']/i);
        if (match) return match[1];
    }
    return null;
}

async function fetchFeed(source) {
    try {
        const feed = await parser.parseURL(source.url);
        return feed.items.map((item) => ({
            id: Buffer.from(item.link || item.guid || item.title || '').toString('base64').substring(0, 64),
            title: item.title || 'Untitled',
            summary: item.contentSnippet
                ? item.contentSnippet.substring(0, 300)
                : (item.content ? item.content.replace(/<[^>]*>/g, '').substring(0, 300) : ''),
            url: item.link || '',
            source: source.name,
            sector: source.sector,
            image: extractImage(item),
            publishedAt: item.pubDate || item.isoDate || new Date().toISOString(),
            fetchedAt: new Date().toISOString(),
        }));
    } catch (err) {
        console.error(`Failed to fetch feed: ${source.name} (${source.url}):`, err.message);
        return [];
    }
}

function deduplicateArticles(articles) {
    const seen = new Map();
    for (const article of articles) {
        const key = article.url || article.title;
        if (!seen.has(key)) {
            seen.set(key, article);
        }
    }
    return Array.from(seen.values());
}

async function getAllArticles() {
    const cacheKey = 'all_articles';
    const cached = cache.get(cacheKey);
    if (cached) {
        console.log('Serving articles from cache');
        return cached;
    }

    console.log('Fetching fresh articles from RSS feeds...');
    const sources = db.getActiveSources();

    const feedPromises = sources.map((source) => fetchFeed(source));
    const results = await Promise.allSettled(feedPromises);

    let allArticles = [];
    for (const result of results) {
        if (result.status === 'fulfilled') {
            allArticles = allArticles.concat(result.value);
        }
    }

    // Deduplicate
    allArticles = deduplicateArticles(allArticles);

    // Sort by date (newest first)
    allArticles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

    // Cache the results
    cache.set(cacheKey, allArticles);
    console.log(`Cached ${allArticles.length} articles`);

    return allArticles;
}

async function getFilteredArticles({ sector, search, page = 1, limit = 20 }) {
    let articles = await getAllArticles();

    // Filter by sector(s)
    if (sector) {
        const sectors = sector.split(',').map((s) => s.trim().toLowerCase());
        articles = articles.filter((a) =>
            sectors.includes(a.sector.toLowerCase())
        );
    }

    // Filter by search term
    if (search) {
        const term = search.toLowerCase();
        articles = articles.filter(
            (a) =>
                a.title.toLowerCase().includes(term) ||
                a.summary.toLowerCase().includes(term) ||
                a.source.toLowerCase().includes(term)
        );
    }

    const total = articles.length;
    const start = (page - 1) * limit;
    const paginated = articles.slice(start, start + limit);

    return {
        articles: paginated,
        total,
        page: Number(page),
        totalPages: Math.ceil(total / limit),
    };
}

function clearCache() {
    cache.flushAll();
}

module.exports = { getAllArticles, getFilteredArticles, clearCache };
