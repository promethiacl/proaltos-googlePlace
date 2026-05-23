const PLACE_IDS = {
  chile: 'ChIJmSPYDI58ywcRkD8Tqd9JcmI',
  argentina: 'ChIJVXylQZnLvJURL9-iNRrDHhc'
};

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { place_id, language = 'es' } = req.query;

  if (!place_id) {
    return res.status(400).json({ error: 'place_id is required' });
  }

  const resolvedPlaceId = PLACE_IDS[place_id.toLowerCase()] ?? place_id;

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured' });
  }

  const url = `https://places.googleapis.com/v1/places/${resolvedPlaceId}?languageCode=${language}`;

  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'id,displayName,rating,userRatingCount,reviews',
      },
    });

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch from Google API', detail: error.message });
  }
}