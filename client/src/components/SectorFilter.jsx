import './SectorFilter.css';

const SECTORS = [
    { id: 'all', label: 'All', icon: '🌐' },
    { id: 'Technology', label: 'Technology', icon: '💻' },
    { id: 'AI', label: 'AI', icon: '🤖' },
    { id: 'Finance', label: 'Finance', icon: '📈' },
    { id: 'Crypto', label: 'Crypto', icon: '₿' },
    { id: 'Business', label: 'Business', icon: '💼' },
    { id: 'Startups', label: 'Startups', icon: '🚀' },
    { id: 'Global', label: 'Global', icon: '🌍' },
];

export default function SectorFilter({ selected, onChange }) {
    function toggle(sectorId) {
        if (sectorId === 'all') {
            onChange([]);
            return;
        }
        const isActive = selected.includes(sectorId);
        if (isActive) {
            onChange(selected.filter((s) => s !== sectorId));
        } else {
            onChange([...selected, sectorId]);
        }
    }

    return (
        <div className="sector-filter">
            {SECTORS.map((sector) => {
                const isActive = sector.id === 'all'
                    ? selected.length === 0
                    : selected.includes(sector.id);
                return (
                    <button
                        key={sector.id}
                        className={`sector-chip ${isActive ? 'active' : ''}`}
                        onClick={() => toggle(sector.id)}
                        id={`filter-${sector.id}`}
                    >
                        <span className="chip-icon">{sector.icon}</span>
                        <span className="chip-label">{sector.label}</span>
                    </button>
                );
            })}
        </div>
    );
}
