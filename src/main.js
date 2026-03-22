let map, userLat = 13.5990, userLng = 100.5998, restaurants = [], filtered = [], activeFilter = 'all', restaurantMarkers = [];

const COLOR = {
  'อาหารไทย': '#ff6b35', 'อาหารจีน': '#f7b801', 'อาหารญี่ปุ่น': '#d62828',
  'อาหารเกาหลี': '#f77f00', 'อาหารอิตาลี': '#2a9d8f', 'เบเกอรี่': '#e76f51',
  'ร้านกาแฟ': '#264653', 'ร้านอาหาร': '#457b9d'
};

const EMOJI = {
  'อาหารไทย': '🍛', 'อาหารจีน': '🥢', 'อาหารญี่ปุ่น': '🍣', 'อาหารเกาหลี': '🥘',
  'อาหารอิตาลี': '🍝', 'เบเกอรี่': '🥐', 'ร้านกาแฟ': '☕', 'ร้านอาหาร': '🍽️'
};

const MOCK_NAMES = [
  ['ครัวคุณแม่', 'อาหารไทย'], ['ส้มตำอีสาน', 'อาหารไทย'], ['ข้าวแสนอร่อย', 'อาหารไทย'],
  ['ต้มยำป่า', 'อาหารไทย'], ['ลาบก๋วยเตี๋ยว', 'อาหารไทย'], ['ราดหน้าหน้าร้าน', 'อาหารไทย'],
  ['มี่ไคลี่', 'อาหารไทย'], ['ข้าวซอยเครื่องที่', 'อาหารไทย'], ['เกี่ยวเหล้า', 'อาหารไทย'],
  ['เชิงชาน', 'อาหารไทย'], ['ใจสวรรค์', 'อาหารไทย'], ['บ้านโบราณ', 'อาหารไทย'],
  ['ต้นสน', 'อาหารไทย'], ['ชลาศัย', 'อาหารไทย'], ['สวรรค์อีสาน', 'อาหารไทย'],
  ['สิงห์ทอง', 'อาหารไทย'], ['ปัญญาศิลป์', 'อาหารไทย'], ['ลนตำ', 'อาหารไทย'],
  ['ทริปเปิ้ล', 'อาหารไทย'], ['ยวสมาคม', 'อาหารไทย'], ['ข้าววุ้ง', 'อาหารไทย'],
  ['สีสวนต์', 'อาหารไทย'], ['ครัวเฉาว้ง', 'อาหารไทย'], ['ผัดกระเพราหมูสับ', 'อาหารไทย'],
  ['ยินยาอร่อยชาววัง', 'อาหารไทย'], ['ฮวงจุ้ย', 'อาหารไทย'], ['ดื่มด่ำ', 'อาหารไทย'],
  ['ส้มตำสมบูรณ์', 'อาหารไทย'], ['กุยช่ายเหม็ด', 'อาหารไทย'], ['เกี่ยวเลี้ยง', 'อาหารไทย'],
  ['ชาววัง', 'อาหารไทย'], ['ส้มตำช้างสมบูรณ์', 'อาหารไทย'], ['โต้งกาแฟ', 'ร้านกาแฟ'],
  ['เอสเพรสโซ่', 'ร้านกาแฟ'], ['ชานมไข่มุก', 'ร้านกาแฟ'], ['บ้านบัญชร', 'ร้านกาแฟ'],
  ['ร้านกาแฟสวนใจ', 'ร้านกาแฟ'], ['วิญญาณกาแฟ', 'ร้านกาแฟ'], ['โฉมงาม', 'เบเกอรี่'],
  ['ชีส่วรรค์เมืองไทย', 'เบเกอรี่'], ['ปี๊บแพน', 'เบเกอรี่'], ['ปาท้องหอมม', 'เบเกอรี่'],
  ['ซูชิ86', 'อาหารญี่ปุ่น'], ['เอโด้', 'อาหารญี่ปุ่น'], ['อาจิ', 'อาหารญี่ปุ่น'],
  ['ราเม่นฉันทร์', 'อาหารญี่ปุ่น'], ['ชุลมุนาฉัน', 'อาหารญี่ปุ่น'], ['สื่อโสโช', 'อาหารญี่ปุ่น'],
];

function initMap() {
  map = L.map('map').setView([userLat, userLng], 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(map);
  L.marker([userLat, userLng], {
    icon: L.divIcon({
      className: '',
      html: '<div style="background:linear-gradient(135deg, #667eea 0%, #764ba2 100%);width:30px;height:30px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 10px rgba(0,0,0,0.3)"><span style="font-size:16px">📍</span></div>',
      iconSize: [30, 30], iconAnchor: [15, 15]
    })
  }).addTo(map).bindPopup('📍 ตำแหน่งของคุณ', { closeButton: false });
  updateRadiusCircle();
}

function updateMapCenter(lat, lng) {
  map.setView([lat, lng], 13);
}

function updateRadiusCircle() {
  map.eachLayer(c => {
    if (c instanceof L.Circle) map.removeLayer(c);
  });
  const radius = parseInt(document.getElementById('radius').value);
  L.circle([userLat, userLng], {
    color: 'rgba(102, 126, 234, 0.5)', fill: true,
    fillColor: 'rgba(102, 126, 234, 0.1)', fillOpacity: 0.3,
    weight: 2, radius: radius, dashArray: '5, 5'
  }).addTo(map);
}

function renderList(items) {
  const list = document.getElementById('list');
  list.innerHTML = '';
  if (items.length === 0) {
    document.getElementById('emptyState').style.display = 'flex';
    return;
  }
  items.forEach((r, i) => {
    const el = document.createElement('div');
    el.className = 'restaurant-card';
    el.innerHTML = `
      <div class="card-logo" style="background:${COLOR[r.type] || '#888'}">
        <span>${EMOJI[r.type] || '🍽️'}</span>
      </div>
      <div class="card-body">
        <div class="card-header">
          <div>
            <div class="card-name">${r.name}</div>
            <div class="card-type">${r.type}</div>
          </div>
          <div class="card-meta">
            <span>⭐ ${r.rating}</span>
            <span>${r.reviewCount} รีวิว</span>
          </div>
        </div>
        <div class="card-footer">
          <button class="card-btn" onclick="focusMarker({lat:${r.lat},lng:${r.lng},id:${r.id}})">ดูแผนที่ 🗺️</button>
          <a href="https://www.google.com/maps/search/${encodeURIComponent(r.name)}/@${r.lat},${r.lng},17z" target="_blank" class="card-link">Google Maps ↗</a>
        </div>
      </div>
    `;
    list.appendChild(el);
  });
  document.getElementById('emptyState').style.display = 'none';
  document.getElementById('sectionHeader').style.display = 'block';
  document.getElementById('sectionHeader').textContent = `${items.length} ร้านอาหารใกล้คุณ`;
}

function clearMarkers() {
  restaurantMarkers.forEach(m => map.removeLayer(m));
  restaurantMarkers = [];
}

function addMarkersToMap(list) {
  clearMarkers();
  list.forEach(r => {
    const color = COLOR[r.type] || '#888';
    const emoji = EMOJI[r.type] || '🍽️';
    const icon = L.divIcon({
      className: '',
      html: `<div style="background:${color};width:32px;height:32px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2.5px solid rgba(255,255,255,0.85);display:flex;align-items:center;justify-content:center;box-shadow:0 3px 12px rgba(0,0,0,0.5);cursor:pointer"><span style="transform:rotate(45deg);font-size:14px;line-height:1">${emoji}</span></div>`,
      iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -36]
    });
    const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(r.name)}/@${r.lat},${r.lng},17z`;
    const marker = L.marker([r.lat, r.lng], { icon }).addTo(map).bindPopup(`
      <div class="popup-inner">
        <div class="popup-type">${r.type}</div>
        <div class="popup-name">${r.name}</div>
        <div class="popup-meta">
          <span>⭐ ${r.rating}</span>
          <span>${r.price}</span>
          <span>${r.dist<1000?r.dist+'ม.':(r.dist/1000).toFixed(1)+'กม.'}</span>
          <span style="color:${r.isOpen?'#06d6a0':'#ef476f'}">${r.isOpen?'✅ เปิด':'❌ ปิด'}</span>
        </div>
        <a href="${mapsUrl}" target="_blank" class="popup-btn">🗺️ เปิด Google Maps</a>
      </div>
    `, { maxWidth: 220 });
    marker._rid = r.id;
    restaurantMarkers.push(marker);
  });
}

function focusMarker(r) {
  map.flyTo([r.lat, r.lng], 16, { duration: 0.8 });
  const m = restaurantMarkers.find(x => x._rid === r.id);
  if (m) setTimeout(() => m.openPopup(), 900);
}

function haversine(la1, lo1, la2, lo2) {
  const R = 6371, dL = (la2-la1)*Math.PI/180, dN = (lo2-lo1)*Math.PI/180;
  const a = Math.sin(dL/2)**2 + Math.cos(la1*Math.PI/180)*Math.cos(la2*Math.PI/180)*Math.sin(dN/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function generateMock(lat, lng, radius) {
  const km = radius/1000, count = 18 + Math.floor(Math.random()*8), result = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random()*2*Math.PI, d = (0.05+Math.random()*0.9)*km;
    const rLat = lat + (d/111)*Math.cos(angle);
    const rLng = lng + (d/(111*Math.cos(lat*Math.PI/180)))*Math.sin(angle);
    const [name, type] = MOCK_NAMES[Math.floor(Math.random()*MOCK_NAMES.length)];
    result.push({
      id: i, name, type, lat: rLat, lng: rLng,
      rating: parseFloat((3.5+Math.random()*1.5).toFixed(1)),
      reviewCount: Math.floor(50+Math.random()*500),
      price: ['฿','฿฿','฿฿฿'][Math.floor(Math.random()*3)],
      isOpen: Math.random() > 0.25,
      dist: Math.round(haversine(lat,lng,rLat,rLng)*1000)
    });
  }
  return result.sort((a,b) => a.dist - b.dist);
}

function showStatus(msg) {
  const bar = document.getElementById('statusBar');
  bar.textContent = msg; bar.classList.add('show');
  clearTimeout(bar._t);
  bar._t = setTimeout(()=>bar.classList.remove('show'), 3000);
}

function getLocation() {
  showStatus('📡 กำลังหาตำแหน่งของคุณ...');
  if (!navigator.geolocation) { 
    showStatus('❌ เบราว์เซอร์ไม่รองรับ GPS'); 
    return; 
  }
  navigator.geolocation.getCurrentPosition(
    p => { 
      userLat = p.coords.latitude; 
      userLng = p.coords.longitude; 
      document.getElementById('addressInput').value = '';
      updateMapCenter(userLat, userLng); 
      showStatus('✅ พบตำแหน่งของคุณแล้ว!'); 
      searchRestaurants(); 
    },
    (err) => { 
      showStatus('⚠️ GPS ใช้ไม่ได้ ลองพิมที่อยู่แทน'); 
      document.getElementById('addressInput').focus();
    }
  );
}

async function geocodeAddress(address) {
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1&countrycodes=th`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'RestaurantFinder/1.0' }
    });
    if (!response.ok) throw new Error('Geocoding failed');
    const data = await response.json();
    if (!data || data.length === 0) {
      showStatus('❌ ไม่พบที่อยู่นี้ กรุณาลองใหม่');
      return null;
    }
    const result = data[0];
    userLat = parseFloat(result.lat);
    userLng = parseFloat(result.lon);
    return result;
  } catch (error) {
    showStatus('❌ เกิดข้อผิดพลาดในการค้นหาที่อยู่');
    console.error('Geocoding error:', error);
    return null;
  }
}

function searchByAddress() {
  const address = document.getElementById('addressInput').value.trim();
  if (!address) {
    showStatus('❌ กรุณาพิมที่อยู่');
    return;
  }
  showStatus('🔄 กำลังค้นหา ' + address + '...');
  geocodeAddress(address).then(result => {
    if (result) {
      updateMapCenter(userLat, userLng);
      showStatus(`✅ พบ ${result.name || result.display_name}!`);
      setTimeout(() => searchRestaurants(), 500);
    }
  });
}

function searchByAddressOrGPS() {
  const address = document.getElementById('addressInput').value.trim();
  if (address) {
    searchByAddress();
  } else {
    searchRestaurants();
  }
}

function searchRestaurants() {
  const radius = parseInt(document.getElementById('radius').value);
  document.getElementById('loading').style.display = 'block';
  document.getElementById('list').innerHTML = '';
  document.getElementById('emptyState').style.display = 'none';
  document.getElementById('sectionHeader').style.display = 'none';
  document.getElementById('winnerCard').style.display = 'none';
  clearMarkers();

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  const params = new URLSearchParams({
    lat: userLat,
    lng: userLng,
    radius,
    type: activeFilter || 'all'
  });

  fetch(`${apiUrl}/api/restaurants?${params.toString()}`)
    .then(res => {
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      return res.json();
    })
    .then(data => {
      restaurants = data.results || [];
      applyFilter();
      document.getElementById('loading').style.display = 'none';
      const source = data.source === 'osm' ? '🌍 OpenStreetMap' : '📋 Mock Data';
      showStatus(`🍽️ พบ ${filtered.length} ร้านอาหาร (${source})`);
      if (filtered.length > 0) {
        const bounds = L.latLngBounds([[userLat,userLng], ...filtered.map(r=>[r.lat,r.lng])]);
        map.fitBounds(bounds, { padding:[45,45], maxZoom:15 });
      }
    })
    .catch(err => {
      console.error('API failed:', err);
      showStatus('⚠️ API fail > ใช้ข้อมูลสำรอง');
      setTimeout(() => {
        restaurants = generateMock(userLat, userLng, radius);
        applyFilter();
        document.getElementById('loading').style.display = 'none';
        showStatus(`🔁 Fallback: ${filtered.length} ร้าน (📋 Mock)`);
        if (filtered.length > 0) {
          const bounds = L.latLngBounds([[userLat,userLng], ...filtered.map(r=>[r.lat,r.lng])]);
          map.fitBounds(bounds, { padding:[45,45], maxZoom:15 });
        }
      }, 500);
    });
}

function applyFilter() {
  filtered = activeFilter === 'all' ? [...restaurants] : restaurants.filter(r => r.type === activeFilter);
  renderList(filtered);
  addMarkersToMap(filtered);
}

function setFilter(el, type) {
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  activeFilter = type;
  if (restaurants.length > 0) applyFilter();
}

function spinRandom() {
  if (filtered.length === 0) { showStatus('❌ ไม่มีร้านอาหาร กรุณาค้นหาก่อน'); return; }
  document.getElementById('winnerCard').style.display = 'none';
  const banner = document.getElementById('spinBanner');
  banner.style.display = 'flex'; banner.style.animation = 'none';
  setTimeout(() => { banner.style.animation = 'spin 0.6s'; }, 10);
  const spins = 8 + Math.floor(Math.random()*6);
  let current = Math.floor(Math.random()*filtered.length);
  for (let i = 0; i < spins; i++) {
    setTimeout(() => { banner.innerHTML = filtered[current].name; current = (current+1) % filtered.length; }, i*100);
  }
  setTimeout(() => {
    const winner = filtered[current];
    document.getElementById('winnerCard').style.display = 'flex';
    document.getElementById('winnerCard').innerHTML = `
      <div class="card-logo" style="background:${COLOR[winner.type] || '#888'}">
        <span>${EMOJI[winner.type] || '🍽️'}</span>
      </div>
      <div style="flex:1">
        <div style="margin:0 20px">
          <div class="card-name">${winner.name}</div>
          <div class="card-type">${winner.type}</div>
          <div class="card-meta" style="margin-top:8px">
            <span>⭐ ${winner.rating}</span>
            <span>${winner.dist<1000?winner.dist+'ม.':(winner.dist/1000).toFixed(1)+'กม.'}</span>
          </div>
        </div>
      </div>
      <a href="https://www.google.com/maps/search/${encodeURIComponent(winner.name)}/@${winner.lat},${winner.lng},17z" target="_blank" class="card-link">Google Maps ↗</a>
    `;
    focusMarker(winner);
  }, spins*100+200);
}

document.addEventListener('DOMContentLoaded', initMap);

window.getLocation = getLocation;
window.searchRestaurants = searchRestaurants;
window.setFilter = setFilter;
window.spinRandom = spinRandom;
window.updateRadiusCircle = updateRadiusCircle;
window.searchByAddress = searchByAddress;
window.searchByAddressOrGPS = searchByAddressOrGPS;
window.geocodeAddress = geocodeAddress;
