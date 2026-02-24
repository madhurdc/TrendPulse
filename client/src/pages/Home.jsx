import { useState, useEffect, useCallback, useRef } from 'react';
import SearchBar from '../components/SearchBar';
import SectorFilter from '../components/SectorFilter';
import TrendingBar from '../components/TrendingBar';
import NewsCard from '../components/NewsCard';
import { useAuth } from '../context/AuthContext';
import './Home.css';

export default function Home() {
    const { user, token } = useAuth();
    const [articles, setArticles] = useState([]);
    const [trending, setTrending] = useState([]);
    const [sectors, setSectors] = useState([]);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [trendingLoading, setTrendingLoading] = useState(true);
    const [bookmarks, setBookmarks] = useState(new Set());
    const [error, setError] = useState('');
    const observerRef = useRef(null);
    const lastCardRef = useRef(null);

    // Fetch bookmarks
    useEffect(() => {
        if (user && token) {
            fetch('/api/bookmarks', {
                headers: { Authorization: `Bearer ${token}` },
            })
                .then((r) => r.json())
                .then((data) => {
                    if (Array.isArray(data)) {
                        setBookmarks(new Set(data.map((b) => b.url)));
                    }
                })
                .catch(() => { });
        }
    }, [user, token]);

    // Fetch trending
    useEffect(() => {
        setTrendingLoading(true);
        fetch('/api/trending')
            .then((r) => r.json())
            .then((data) => {
                if (Array.isArray(data)) setTrending(data);
            })
            .catch(() => { })
            .finally(() => setTrendingLoading(false));
    }, []);

    // Fetch articles
    const fetchArticles = useCallback(async (pageNum = 1, append = false) => {
        if (pageNum === 1) setLoading(true);
        else setLoadingMore(true);
        setError('');

        try {
            const params = new URLSearchParams({
                page: pageNum.toString(),
                limit: '20',
            });
            if (sectors.length > 0) params.set('sector', sectors.join(','));
            if (search) params.set('search', search);

            const res = await fetch(`/api/news?${params}`);
            const data = await res.json();

            if (append) {
                setArticles((prev) => [...prev, ...(data.articles || [])]);
            } else {
                setArticles(data.articles || []);
            }
            setTotalPages(data.totalPages || 1);
        } catch (err) {
            setError('Failed to load news. Please try again.');
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [sectors, search]);

    useEffect(() => {
        setPage(1);
        fetchArticles(1, false);
    }, [sectors, search, fetchArticles]);

    // Infinite scroll
    useEffect(() => {
        if (observerRef.current) observerRef.current.disconnect();
        observerRef.current = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && !loadingMore && page < totalPages) {
                    const nextPage = page + 1;
                    setPage(nextPage);
                    fetchArticles(nextPage, true);
                }
            },
            { threshold: 0.1 }
        );
        if (lastCardRef.current) observerRef.current.observe(lastCardRef.current);
        return () => observerRef.current?.disconnect();
    }, [page, totalPages, loadingMore, fetchArticles]);

    async function handleBookmark(article) {
        if (!user || !token) return;
        const isBookmarked = bookmarks.has(article.url);

        if (isBookmarked) {
            // Get bookmark ID then delete
            const res = await fetch('/api/bookmarks', {
                headers: { Authorization: `Bearer ${token}` },
            });
            const bmarks = await res.json();
            const found = bmarks.find((b) => b.url === article.url);
            if (found) {
                await fetch(`/api/bookmarks/${found.id}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` },
                });
                setBookmarks((prev) => {
                    const next = new Set(prev);
                    next.delete(article.url);
                    return next;
                });
            }
        } else {
            await fetch('/api/bookmarks', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    title: article.title,
                    summary: article.summary,
                    url: article.url,
                    source: article.source,
                    image: article.image,
                    sector: article.sector,
                    publishedAt: article.publishedAt,
                }),
            });
            setBookmarks((prev) => new Set([...prev, article.url]));
        }
    }

    function handleTrendingClick(topic) {
        setSearch(topic.toLowerCase());
    }

    return (
        <div className="page">
            <div className="container">
                <header className="home-header">
                    <div className="home-hero">
                        <h1 className="home-title">
                            Stay Ahead of the <span className="gradient-text">Curve</span>
                        </h1>
                        <p className="home-subtitle">
                            Real-time news aggregated from top sources across Technology, Finance, AI, Crypto, and more.
                        </p>
                    </div>
                    <SearchBar value={search} onChange={setSearch} />
                </header>

                <TrendingBar topics={trending} onTopicClick={handleTrendingClick} loading={trendingLoading} />

                <div className="filters-row">
                    <SectorFilter selected={sectors} onChange={setSectors} />
                </div>

                {error && (
                    <div className="error-banner">
                        <span>⚠️</span> {error}
                        <button onClick={() => fetchArticles(1, false)} className="btn btn-sm btn-secondary">Retry</button>
                    </div>
                )}

                {loading ? (
                    <div className="news-grid">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="news-card-skeleton card">
                                <div className="skeleton" style={{ paddingTop: '56.25%' }} />
                                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    <div className="skeleton" style={{ height: '20px', width: '90%' }} />
                                    <div className="skeleton" style={{ height: '14px', width: '100%' }} />
                                    <div className="skeleton" style={{ height: '14px', width: '70%' }} />
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                                        <div className="skeleton" style={{ height: '14px', width: '80px' }} />
                                        <div className="skeleton" style={{ height: '14px', width: '50px' }} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : articles.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📰</div>
                        <h3>No articles found</h3>
                        <p>Try adjusting your filters or search term, or check back later for fresh content.</p>
                    </div>
                ) : (
                    <>
                        <div className="news-grid">
                            {articles.map((article, i) => (
                                <div
                                    key={article.id || article.url || i}
                                    ref={i === articles.length - 1 ? lastCardRef : null}
                                    style={{ animationDelay: `${(i % 20) * 0.05}s` }}
                                >
                                    <NewsCard
                                        article={article}
                                        onBookmark={handleBookmark}
                                        isBookmarked={bookmarks.has(article.url)}
                                    />
                                </div>
                            ))}
                        </div>
                        {loadingMore && (
                            <div className="loading-center" style={{ padding: '32px' }}>
                                <div className="spinner spinner-lg" />
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
