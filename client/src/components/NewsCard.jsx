import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './NewsCard.css';

const SECTOR_COLORS = {
    Technology: '#6366f1',
    AI: '#8b5cf6',
    Finance: '#10b981',
    Crypto: '#f59e0b',
    Business: '#3b82f6',
    Startups: '#ec4899',
    Global: '#06b6d4',
};

const FALLBACK_IMAGES = {
    Technology: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=250&fit=crop',
    AI: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=250&fit=crop',
    Finance: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=250&fit=crop',
    Crypto: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=400&h=250&fit=crop',
    Business: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=250&fit=crop',
    Startups: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400&h=250&fit=crop',
    Global: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=250&fit=crop',
};

function timeAgo(dateStr) {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now - date;
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
}

export default function NewsCard({ article, onBookmark, isBookmarked, style }) {
    const { user, token } = useAuth();
    const [saving, setSaving] = useState(false);
    const [imgError, setImgError] = useState(false);

    const sectorColor = SECTOR_COLORS[article.sector] || '#6366f1';
    const imgSrc = (!article.image || imgError)
        ? (FALLBACK_IMAGES[article.sector] || FALLBACK_IMAGES.Technology)
        : article.image;

    async function handleBookmark(e) {
        e.preventDefault();
        e.stopPropagation();
        if (!user || saving) return;
        setSaving(true);
        try {
            await onBookmark?.(article);
        } finally {
            setSaving(false);
        }
    }

    return (
        <article className="news-card card animate-fade-in-up" style={style}>
            <a href={article.url} target="_blank" rel="noopener noreferrer" className="news-card-link">
                <div className="news-card-image-wrapper">
                    <img
                        src={imgSrc}
                        alt={article.title}
                        className="news-card-image"
                        loading="lazy"
                        onError={() => setImgError(true)}
                    />
                    <span className="news-card-sector" style={{ backgroundColor: sectorColor }}>
                        {article.sector}
                    </span>
                </div>
                <div className="news-card-body">
                    <h3 className="news-card-title">{article.title}</h3>
                    {article.summary && (
                        <p className="news-card-summary">{article.summary}</p>
                    )}
                    <div className="news-card-meta">
                        <div className="news-card-source">
                            <span className="source-dot" style={{ backgroundColor: sectorColor }} />
                            <span>{article.source}</span>
                        </div>
                        <span className="news-card-time">{timeAgo(article.publishedAt || article.published_at)}</span>
                    </div>
                </div>
            </a>
            {user && (
                <button
                    className={`bookmark-btn ${isBookmarked ? 'bookmarked' : ''}`}
                    onClick={handleBookmark}
                    disabled={saving}
                    title={isBookmarked ? 'Remove bookmark' : 'Save article'}
                    aria-label={isBookmarked ? 'Remove bookmark' : 'Save article'}
                >
                    {isBookmarked ? '★' : '☆'}
                </button>
            )}
        </article>
    );
}
