const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY || import.meta.env.GOOGLE_API_KEY;

/**
 * Fetch nearby places for a given query and location using Google Places API
 */
export async function getNearbyPlaces(keyword, lat, lng) {
    const url = `/google-places-api/maps/api/place/nearbysearch/json?keyword=${encodeURIComponent(keyword)}&location=${lat},${lng}&radius=3000&key=${API_KEY}`;

    try {
        console.log("Fetching nearby places. Keyword:", keyword, "Lat:", lat, "Lng:", lng);
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = await response.json();
        console.log("Nearby places response:", data);
        if (data.status === 'REQUEST_DENIED') {
            throw new Error(`API Key error: ${data.error_message}`);
        }
        return data.results || [];
    } catch (error) {
        console.error("Error fetching places:", error);
        throw error;
    }
}

/**
 * Fetch detailed info for a specific place using Place ID
 */
export async function getPlaceDetails(placeId) {
    const url = `/google-places-api/maps/api/place/details/json?place_id=${placeId}&fields=name,formatted_phone_number,photos,formatted_address,website,url&key=${API_KEY}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = await response.json();
        return data.result || null;
    } catch (error) {
        console.error("Error fetching place details:", error);
        throw error;
    }
}

/**
 * Generate a photo URL from photo reference
 */
export function getPhotoUrl(photoReference) {
    if (!photoReference) return null;
    return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=1200&photo_reference=${photoReference}&key=${API_KEY}`;
}
