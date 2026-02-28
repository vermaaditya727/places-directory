import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiMapPin, FiMoon, FiSun } from 'react-icons/fi';

export default function SearchScreen() {
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();
    const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

    const toggleTheme = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        setErrorMsg('');

        if (!navigator.geolocation) {
            setErrorMsg("Geolocation not supported by this browser.");
            setLoading(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setLoading(false);
                navigate('/results', { state: { query, lat: latitude, lng: longitude } });
            },
            (error) => {
                console.error(error);
                setLoading(false);
                setErrorMsg("Please enable location access to find nearby places.");
            }
        );
    };

    return (
        <div className="screen search-screen">
            <button className="theme-toggle-btn" onClick={toggleTheme}>
                {theme === 'light' ? <FiMoon /> : <FiSun />}
            </button>

            <div className="search-header">
                <h1 className="search-title">
                    <FiMapPin style={{ color: 'var(--primary)', strokeWidth: '2.5px' }} />
                    Placeline
                </h1>
                <p className="search-subtitle">
                    Instant contact details for{' '}
                    <span className="tagline-highlight">
                        nearby places.
                        <img src="/underline.png" alt="" className="hand-drawn-underline" />
                    </span>
                </p>
            </div>

            <form onSubmit={handleSearch}>
                <div className="search-input-wrapper">
                    <FiSearch className="search-icon" />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search gyms, salons, clinics..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        disabled={loading}
                    />
                </div>

                {errorMsg && <div style={{ color: 'var(--danger)', marginBottom: '16px', fontSize: '14px', textAlign: 'center' }}>{errorMsg}</div>}

                <button
                    type="submit"
                    className="search-button"
                    disabled={loading || !query.trim()}
                >
                    {loading ? 'Getting location...' : 'Search Nearby'}
                </button>
            </form>

            <div style={{ marginTop: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                {/* Spacing preserved, icon removed */}
            </div>
        </div>
    );
}
