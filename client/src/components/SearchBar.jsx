import './SearchBar.css';

export default function SearchBar({ value, onChange, onSearch }) {
    function handleSubmit(e) {
        e.preventDefault();
        onSearch?.();
    }

    return (
        <form className="search-bar" onSubmit={handleSubmit}>
            <span className="search-icon">🔍</span>
            <input
                type="text"
                className="search-input"
                placeholder="Search articles, topics, sources..."
                value={value}
                onChange={(e) => onChange(e.target.value)}
                id="search-articles"
            />
            {value && (
                <button type="button" className="search-clear" onClick={() => onChange('')}>
                    ✕
                </button>
            )}
        </form>
    );
}
