import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiChevronLeft, FiPhone, FiXCircle } from 'react-icons/fi';
import { getNearbyPlaces, getPlaceDetails } from '../utils/api';
import { calculateDistance } from '../utils/distance';

export default function ResultsScreen() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const [places, setPlaces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        if (!state || !state.query || !state.lat || !state.lng) {
            navigate('/');
            return;
        }

        const fetchResults = async () => {
            setLoading(true);
            try {
                const { query, lat, lng } = state;
                const results = await getNearbyPlaces(query, lat, lng);

                if (!results || results.length === 0) {
                    setPlaces([]);
                    setLoading(false);
                    return;
                }

                const validPlaces = [];
                let detailErrors = 0;
                let lastDetailError = null;

                // Fetch details for each to get phone number
                for (const place of results) {
                    try {
                        const details = await getPlaceDetails(place.place_id);
                        if (details && details.formatted_phone_number) {
                            const distance = calculateDistance(
                                lat,
                                lng,
                                place.geometry.location.lat,
                                place.geometry.location.lng
                            );

                            validPlaces.push({
                                id: place.place_id,
                                name: details.name || place.name,
                                phone: details.formatted_phone_number,
                                address: details.formatted_address,
                                distance: distance,
                                photos: details.photos || [],
                                website: details.website || details.url
                            });
                        }
                    } catch (err) {
                        detailErrors++;
                        lastDetailError = err;
                        console.error("Error fetching details for place", place.place_id, err);
                    }
                }

                if (validPlaces.length === 0 && results.length > 0 && detailErrors > 0) {
                    throw new Error(`Found ${results.length} places, but failed to fetch their details. Last error: ${lastDetailError?.message || 'Unknown'}. Did you restart your dev server?`);
                }

                // Sort by distance
                validPlaces.sort((a, b) => a.distance - b.distance);
                setPlaces(validPlaces);
            } catch (err) {
                console.error(err);
                setErrorMsg(err.message || 'Failed to fetch results. Please try again.');
            }
            setLoading(false);
        };

        fetchResults();
    }, [state, navigate]);

    const goBack = () => navigate(-1);

    if (!state) return null;

    return (
        <div className="screen">
            <div className="header-nav">
                <button className="back-button" onClick={goBack}>
                    <FiChevronLeft />
                </button>
                <span className="page-title">{state.query}</span>
            </div>

            {loading && (
                <div className="loader-container">
                    <div className="spinner"></div>
                    <div>Loading places...</div>
                </div>
            )}

            {errorMsg && !loading && (
                <div className="empty-state">
                    <FiXCircle className="empty-icon" />
                    <p>{errorMsg}</p>
                </div>
            )}

            {!loading && !errorMsg && places.length === 0 && (
                <div className="empty-state">
                    <FiXCircle className="empty-icon" />
                    <p>No places found with phone numbers nearby.</p>
                </div>
            )}

            {!loading && places.length > 0 && (
                <div className="list-container">
                    {places.map((place) => (
                        <div
                            key={place.id}
                            className="list-item"
                            onClick={() => navigate(`/details/${place.id}`, { state: { place } })}
                        >
                            <div className="item-info">
                                <div className="item-name">{place.name}</div>
                                <div className="item-distance">{place.distance} km away</div>
                                <div className="item-phone item-phone-text">
                                    {place.phone}
                                </div>
                            </div>
                            <div className="item-action-icon">
                                <FiPhone />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
