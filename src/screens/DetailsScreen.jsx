import { useLocation, useNavigate } from 'react-router-dom';
import { FiChevronLeft, FiPhone, FiMapPin, FiExternalLink, FiImage } from 'react-icons/fi';
import { getPhotoUrl } from '../utils/api';

export default function DetailsScreen() {
    const { state } = useLocation();
    const navigate = useNavigate();

    if (!state || !state.place) {
        navigate('/');
        return null;
    }

    const { place } = state;
    let photoUrl = null;

    if (place.photos && place.photos.length > 0) {
        photoUrl = getPhotoUrl(place.photos[0].photo_reference);
    }

    const handleCall = () => {
        window.location.href = `tel:${place.phone.replace(/[^0-9+]/g, '')}`;
    };

    const openGoogleMaps = () => {
        // Open google maps URL
        window.open(`https://www.google.com/maps/place/?q=place_id:${place.id}`, '_blank');
    };

    return (
        <div className="details-screen">
            <button className="back-button floating-back" onClick={() => navigate(-1)}>
                <FiChevronLeft />
            </button>

            {/* Header Image */}
            {photoUrl ? (
                <img src={photoUrl} alt={place.name} className="details-header-img" />
            ) : (
                <div className="placeholder-img">
                    <FiImage />
                </div>
            )}

            {/* Content */}
            <div className="details-content">
                <h1 className="details-name">{place.name}</h1>
                <div className="details-distance">
                    <FiMapPin /> {place.distance} km away
                </div>

                {/* Contact Style Block */}
                <div className="contact-info-block">
                    {/* Phone Number */}
                    <div className="action-row">
                        <div className="action-info">
                            <span className="action-label">Phone</span>
                            <span className="action-value">{place.phone}</span>
                        </div>
                    </div>

                    {/* Address */}
                    <div className="details-address" style={{ borderBottom: 'none', margin: 0 }}>
                        <div className="action-info">
                            <span className="action-label">Address</span>
                            <span className="action-value" style={{ lineHeight: 1.4, marginTop: '4px' }}>
                                {place.address}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Call Button - Full Width Pill */}
                <div className="call-btn-container">
                    <button className="call-button-full" onClick={handleCall}>
                        <FiPhone size={20} /> Call {place.name.split(' ')[0]}
                    </button>
                </div>
                {/* More Details Button */}
                <button className="more-details-btn" onClick={openGoogleMaps}>
                    More Details on Maps <FiExternalLink style={{ marginLeft: '6px' }} />
                </button>
            </div>
        </div>
    );
}
