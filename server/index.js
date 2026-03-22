import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import path from 'path';
import { fileURLToPath } from 'url';
import { restaurants } from './data.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Serve frontend assets built by Vite
app.use(express.static(path.resolve(__dirname, '../dist')));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.resolve(__dirname, '../dist/index.html'));
});

function haversine(la1, lo1, la2, lo2) {
  const toRad = (x) => x * Math.PI / 180;
  const R = 6371;
  const dLat = toRad(la2 - la1);
  const dLon = toRad(lo2 - lo1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(la1)) * Math.cos(toRad(la2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c * 1000;
}

// Search real restaurants from OpenStreetMap Nominatim API
async function searchNominatim(q, lat, lng, radius) {
  try {
    const radiusKm = (radius / 1000).toFixed(2);
    const searchQueries = [
      `restaurant in ${q}`,
      `cafe in ${q}`,
      `food in ${q}`
    ];

    const allResults = [];

    for (const query of searchQueries) {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=10&countrycodes=th`;
      // Note: Add viewbox to search near specified coordinates
      const viewbox = `${lng - 0.05},${lat - 0.05},${lng + 0.05},${lat + 0.05}`;
      const urlWithViewbox = url + `&viewbox=${viewbox}&bounded=1`;
      
      const response = await fetch(urlWithViewbox, {
        headers: { 'User-Agent': 'RestaurantFinder/1.0' }
      });
      
      if (!response.ok) continue;
      
      const data = await response.json();
      allResults.push(...data);
    }

    // Convert Nominatim results to app format
    return allResults
      .filter((item) => {
        const dist = haversine(lat, lng, parseFloat(item.lat), parseFloat(item.lon));
        return dist <= radius;
      })
      .map((item, idx) => ({
        id: idx,
        name: item.name || item.display_name.split(',')[0],
        type: 'ร้านอาหาร',
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        rating: 4.0,
        reviewCount: 0,
        price: '฿฿',
        isOpen: true,
        dist: Math.round(haversine(lat, lng, parseFloat(item.lat), parseFloat(item.lon)))
      }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 20); // Limit to 20 results
  } catch (error) {
    console.error('Nominatim API error:', error.message);
    return [];
  }
}

app.get('/api/restaurants', async (req, res) => {
  const q = (req.query.q || 'restaurant').trim();
  const type = (req.query.type || 'all').trim().toLowerCase();
  const lat = Number(req.query.lat) || 13.5990;
  const lng = Number(req.query.lng) || 100.5998;
  const radius = Number(req.query.radius) || 1000;
  const useMock = req.query.useMock === 'true';

  // Try OSM Nominatim API first, fallback to mock if it fails
  if (!useMock) {
    const osmResults = await searchNominatim(q, lat, lng, radius);
    if (osmResults.length > 0) {
      return res.json({ total: osmResults.length, results: osmResults, source: 'osm' });
    }
  }

  // Fallback to mock data
  const list = restaurants
    .map((r) => ({ ...r, dist: Math.round(haversine(lat, lng, r.lat, r.lng)) }))
    .filter((r) => r.dist <= radius)
    .filter((r) => (type === 'all' ? true : r.type.toLowerCase() === type))
    .filter((r) => (q === '' ? true : r.name.toLowerCase().includes(q) || r.type.toLowerCase().includes(q)));

  res.json({ total: list.length, results: list.sort((a, b) => a.dist - b.dist), source: 'mock' });
});

app.get('/api/restaurant/:id', (req, res) => {
  const id = Number(req.params.id);
  const r = restaurants.find((x) => x.id === id);
  if (!r) return res.status(404).json({ message: 'Not found' });
  res.json(r);
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Express API ready on http://localhost:${port}`);
});
