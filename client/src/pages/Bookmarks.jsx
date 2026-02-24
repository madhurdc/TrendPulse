import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import NewsCard from '../components/NewsCard';
import './Bookmarks.css';

export default function Bookmarks() {
    const { token } = useAuth();
    const [bookmarks, setBookmarks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookmarks();
    }, []);

    async function fetchBookmarks() {
        setLoading(true);
        try {
            const res = await fetch('/api/bookmarks', {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (Array.isArray(data)) setBookmarks(data);
        } catch {
            // ignore
        } finally {
            setLoading(false);
        }
    }

    async function handleRemove(article) {
        const bm = bookmarks.find((b) => b.url === article.url);
        if (!bm) return;
        try {
            await fetch(`/api/bookmarks/${bm.id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            setBookmarks((prev) => prev.filter((b) => b.id !== bm.id));
        } catch {
            // ignore
        }
    }

    return (
        <div className="page">
            <div className="container">
                <header className="bookmarks-header">
                    <h1>🔖 Saved Articles</h1>
                    <p className="bookmarks-count">{bookmarks.length} article{bookmarks.length !== 1 ? 's' : ''} saved</p>
                </header>

                {loading ? (
                    <div className="loading-center">
                        <div className="spinner spinner-lg" />
                    </div>
                ) : bookmarks.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">🔖</div>
                        <h3>No saved articles yet</h3>
                        <p>Browse the homepage and click the star icon on any article to save it here for later reading.</p>
                    </div>
                ) : (
                    <div className="bookmarks-grid">
                        {bookmarks.map((bm) => (
                            <NewsCard
                                key={bm.id}
                                article={{
                                    ...bm,
                                    publishedAt: bm.published_at,
                                }}
                                onBookmark={handleRemove}
                                isBookmarked={true}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
