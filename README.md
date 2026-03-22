# 🍽️ Restaurant Finder - Full Stack App

Find restaurants around you with real-time map integration, filtering by cuisine type, and random selection feature.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env
```

### Development

Run both frontend and backend:
```bash
npm run dev:all
```

Or separately:
```bash
# Terminal 1: Start backend API (port 3000)
npm run server

# Terminal 2: Start frontend dev server (port 5173)
npm run dev
```

Then open: **http://localhost:5173**

### Build

```bash
npm run build      # Build frontend (outputs to dist/)
npm run preview    # Preview production build
```

## 📁 Project Structure

```
restaurant/
├── index.html              # Main HTML with SEO meta tags
├── package.json            # Dependencies and scripts
├── vite.config.js          # Vite config with API proxy
├── .env                    # Environment variables (DO NOT COMMIT)
├── .env.example           # Environment template
├── .gitignore             # Git ignore rules
├── src/
│   ├── main.js            # Frontend logic (clean architecture)
│   └── style.css          # Styling (separated from HTML)
└── server/
    ├── index.js           # Express API server
    └── data.js            # Restaurant mock data
```

## 🔧 Environment Configuration

Create a `.env` file based on `.env.example`:

```env
VITE_API_URL=http://localhost:3000
VITE_ENV=development
```

**Environment Variables:**
- `VITE_API_URL`: Backend API URL (default: http://localhost:3000)
- `VITE_ENV`: Environment name (development/staging/production)

## ✨ Features

- **Real-time Map**: Leaflet.js integration with OpenStreetMap
- **GPS Location**: Get your current location or use default
- **Restaurant Search**: Filter by cuisine type and radius
- **Distance Calculation**: Haversine formula for accurate distance
- **Random Selection**: Spin the wheel to pick a random restaurant
- **Responsive Design**: Works on desktop and mobile
- **Dark Theme**: Beautiful dark UI with custom colors

## 🔌 API Endpoints

### Get Restaurants
```
GET /api/restaurants?lat=13.5990&lng=100.5998&radius=1000&type=all
```

**Parameters:**
- `lat`: Latitude (default: 13.5990)
- `lng`: Longitude (default: 100.5998)
- `radius`: Search radius in meters (default: 1000)
- `type`: Cuisine type (default: 'all')

**Response:**
```json
{
  "total": 25,
  "results": [
    {
      "id": 1,
      "name": "ครัวคุณแม่",
      "type": "อาหารไทย",
      "lat": 13.6010,
      "lng": 100.6020,
      "rating": 4.5,
      "reviewCount": 150,
      "price": "฿",
      "isOpen": true,
      "dist": 450
    }
  ]
}
```

## 🎯 Next Steps

- [ ] Connect to real restaurant database
- [ ] Add user authentication
- [ ] Implement reviews and ratings
- [ ] Add favorites/bookmarks feature
- [ ] Create PWA for offline support
- [ ] Deploy to production (Vercel/Netlify)

## 📝 Notes

- Frontend and Backend use **clean architecture** with separated files
- CSS is external (`src/style.css`) - no inline styles
- JavaScript is modular (`src/main.js`) - all functions exported to window
- API has fallback to mock data if backend fails
- SEO meta tags included for social sharing

## 👨‍💻 Development Tips

1. Backend changes: Restart `npm run server`
2. Frontend hot reload: Changes auto-reload in browser
3. API debugging: Check browser DevTools Network tab
4. Mock data: Located in `server/data.js`

---

**Created with ❤️ using Vite + Express + Leaflet**
