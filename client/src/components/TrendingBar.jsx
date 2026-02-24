import './TrendingBar.css';

export default function TrendingBar({ topics, onTopicClick, loading }) {
    if (loading) {
        return (
            <div className="trending-bar">
                <div className="trending-label">
                    <span className="trending-icon">🔥</span>
                    <span>Trending</span>
                </div>
                <div className="trending-list">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <span key={i} className="skeleton trending-skeleton" />
                    ))}
                </div>
            </div>
        );
    }

    if (!topics || topics.length === 0) return null;

    return (
        <div className="trending-bar animate-fade-in">
            <div className="trending-label">
                <span className="trending-icon">🔥</span>
                <span>Trending Now</span>
            </div>
            <div className="trending-list">
                {topics.map((t, i) => (
                    <button
                        key={i}
                        className={`trending-tag ${t.isBreaking ? 'breaking' : ''}`}
                        onClick={() => onTopicClick?.(t.topic)}
                    >
                        {t.isBreaking && <span className="breaking-dot" />}
                        <span>{t.topic}</span>
                        <span className="trending-count">{t.count}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
