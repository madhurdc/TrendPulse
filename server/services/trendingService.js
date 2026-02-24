const { getAllArticles } = require('./feedService');

// Common stop words to ignore
const STOP_WORDS = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'up', 'about', 'into', 'through', 'during',
    'before', 'after', 'above', 'below', 'between', 'out', 'off', 'over',
    'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when',
    'where', 'why', 'how', 'all', 'both', 'each', 'few', 'more', 'most',
    'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same',
    'so', 'than', 'too', 'very', 'can', 'will', 'just', 'don', 'should',
    'now', 'it', 'its', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'would',
    'could', 'might', 'must', 'shall', 'may', 'need', 'dare', 'ought',
    'used', 'also', 'get', 'gets', 'got', 'his', 'her', 'he', 'she',
    'they', 'them', 'their', 'what', 'which', 'who', 'whom', 'this',
    'that', 'these', 'those', 'am', 'we', 'you', 'your', 'my', 'me',
    'our', 'i', 'us', 'if', 'as', 'new', 'says', 'said', 'one', 'two',
    'first', 'last', 'long', 'great', 'little', 'just', 'like', 'make',
    'made', 'see', 'way', 'back', 'go', 'come', 'day', 'year', 'take',
    'know', 'think', 'give', 'use', 'find', 'tell', 'ask', 'work', 'seem',
    'feel', 'try', 'leave', 'call', 'keep', 'let', 'begin', 'show',
    'hear', 'play', 'run', 'move', 'live', 'believe', 'bring', 'happen',
    'write', 'provide', 'sit', 'stand', 'lose', 'pay', 'meet', 'include',
    'continue', 'set', 'learn', 'change', 'lead', 'understand', 'watch',
    'follow', 'stop', 'create', 'speak', 'read', 'allow', 'add', 'spend',
    'grow', 'open', 'walk', 'win', 'offer', 'remember', 'love', 'consider',
    'appear', 'buy', 'wait', 'serve', 'die', 'send', 'expect', 'build',
    'stay', 'fall', 'cut', 'reach', 'kill', 'remain', 'report', 'after',
    'via', 'per', 'could', 'vs', 'really', 'even', 'still', 'top', 'over',
]);

async function getTrendingTopics(limit = 15) {
    const articles = await getAllArticles();

    // Only use recent articles (last 48 hours)
    const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000);
    const recent = articles.filter((a) => new Date(a.publishedAt) >= cutoff);

    const wordFreq = {};

    for (const article of recent) {
        const text = `${article.title} ${article.summary}`;
        // Extract meaningful words (2+ chars, not numbers)
        const words = text
            .toLowerCase()
            .replace(/[^a-z0-9\s'-]/g, '')
            .split(/\s+/)
            .filter((w) => w.length > 2 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

        // Count unique words per article to avoid one article dominating
        const uniqueWords = [...new Set(words)];
        for (const word of uniqueWords) {
            wordFreq[word] = (wordFreq[word] || 0) + 1;
        }
    }

    // Sort by frequency and only include words appearing in multiple articles
    const trending = Object.entries(wordFreq)
        .filter(([_, count]) => count >= 2)
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([word, count]) => ({
            topic: word.charAt(0).toUpperCase() + word.slice(1),
            count,
            isBreaking: count >= Math.max(5, recent.length * 0.15),
        }));

    return trending;
}

module.exports = { getTrendingTopics };
