import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

const API_BASE = 'http://localhost:5002/api/places';
const CATEGORIES = ['All', 'Beaches', 'Heritage', 'Hills', 'Wildlife'];

const FALLBACK_PLACES = [
  // ==================== HERITAGE ====================
  {
    _id: 'in-taj-mahal',
    name: 'Taj Mahal',
    category: 'Heritage',
    state: 'Uttar Pradesh',
    city: 'Agra',
    location: 'Dharmapuri, Forest Colony, Agra',
    description: 'Iconic 17th-century white marble mausoleum built by Mughal emperor Shah Jahan, a UNESCO World Heritage Site.',
    bestTime: 'Oct to Mar',
    entryFee: 50,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523',
  },
  {
    _id: 'in-hampi',
    name: 'Hampi Group of Monuments',
    category: 'Heritage',
    state: 'Karnataka',
    city: 'Hampi',
    location: 'Vijayanagara District, Karnataka',
    description: 'Ruins of the medieval Vijayanagara Empire featuring Virupaksha Temple, Vittala Temple, and the stone chariot.',
    bestTime: 'Oct to Feb',
    entryFee: 40,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1',
  },
  {
    _id: 'in-amer-fort',
    name: 'Amer Fort',
    category: 'Heritage',
    state: 'Rajasthan',
    city: 'Jaipur',
    location: 'Devisinghpura, Amer, Jaipur',
    description: 'Hilltop Rajput fortress known for its Sheesh Mahal (Mirror Palace), courtyards, and Maota Lake views.',
    bestTime: 'Oct to Mar',
    entryFee: 100,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41',
  },
  {
    _id: 'in-mysore-palace',
    name: 'Mysore Palace',
    category: 'Heritage',
    state: 'Karnataka',
    city: 'Mysuru',
    location: 'Sayyaji Rao Road, Mysuru',
    description: 'Grand Indo-Saracenic royal residence of the Wadiyar dynasty, illuminated with nearly 100,000 bulbs on Sundays.',
    bestTime: 'Oct to Feb',
    entryFee: 100,
    rating: 4.8,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mysore_Palace-Mysuru-Karnataka_05.jpg',
  },
  {
    _id: 'in-ajanta-ellora',
    name: 'Ellora Caves',
    category: 'Heritage',
    state: 'Maharashtra',
    city: 'Chhatrapati Sambhajinagar',
    location: 'Verul, Maharashtra',
    description: 'Rock-cut Buddhist, Hindu, and Jain cave temples highlighted by the monolithic Kailasa Temple.',
    bestTime: 'Oct to Mar',
    entryFee: 40,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5',
  },
  {
    _id: 'in-meenakshi',
    name: 'Meenakshi Amman Temple',
    category: 'Heritage',
    state: 'Tamil Nadu',
    city: 'Madurai',
    location: 'Madurai Main, Tamil Nadu',
    description: 'Historic Dravidian temple complex famous for its towering, brightly painted gopurams and carved pillared halls.',
    bestTime: 'Oct to Mar',
    entryFee: 0,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220',
  },
  {
    _id: 'in-konark',
    name: 'Konark Sun Temple',
    category: 'Heritage',
    state: 'Odisha',
    city: 'Konark',
    location: 'Puri District, Odisha',
    description: '13th-century temple designed as a monumental stone chariot of the Sun God Surya with intricately carved wheels.',
    bestTime: 'Oct to Feb',
    entryFee: 40,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1590766940554-634a7ed41450',
  },
  {
    _id: 'in-khajuraho',
    name: 'Khajuraho Temples',
    category: 'Heritage',
    state: 'Madhya Pradesh',
    city: 'Khajuraho',
    location: 'Chhatarpur District, Madhya Pradesh',
    description: 'Medieval Hindu and Jain temple complex celebrated for its Nagara-style architecture and detailed sculptures.',
    bestTime: 'Oct to Mar',
    entryFee: 40,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da',
  },
  {
    _id: 'in-charminar',
    name: 'Charminar',
    category: 'Heritage',
    state: 'Telangana',
    city: 'Hyderabad',
    location: 'Charminar Road, Old City, Hyderabad',
    description: 'Iconic 1591 monument with four minarets surrounded by the bustling Laad Bazaar and pearl markets.',
    bestTime: 'Oct to Feb',
    entryFee: 25,
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1603262110263-fb0112e7cc33',
  },

  // ==================== BEACHES ====================
  {
    _id: 'in-malpe-st-marys',
    name: 'Malpe Beach & St. Marys Island',
    category: 'Beaches',
    state: 'Karnataka',
    city: 'Udupi',
    location: 'Malpe Harbour, Udupi',
    description: 'Lively coastal beach with boat ferries to St. Marys Island, famous for its rare hexagonal basalt rock columns.',
    bestTime: 'Oct to Feb',
    entryFee: 200,
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e',
  },
  {
    _id: 'in-palolem',
    name: 'Palolem Beach',
    category: 'Beaches',
    state: 'Goa',
    city: 'Canacona',
    location: 'South Goa',
    description: 'Crescent-shaped shoreline framed by palm groves, calm swimming waters, and kayaking routes.',
    bestTime: 'Nov to Feb',
    entryFee: 0,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2',
  },
  {
    _id: 'in-gokarna-om',
    name: 'Om Beach',
    category: 'Beaches',
    state: 'Karnataka',
    city: 'Gokarna',
    location: 'Uttara Kannada, Karnataka',
    description: 'Scenic cove shaped like the Om symbol, popular for coastal cliff treks, sunsets, and water sports.',
    bestTime: 'Oct to Mar',
    entryFee: 0,
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5',
  },
  {
    _id: 'in-varkala',
    name: 'Varkala Cliff Beach',
    category: 'Beaches',
    state: 'Kerala',
    city: 'Varkala',
    location: 'Thiruvananthapuram District, Kerala',
    description: 'Dramatic red laterite cliffs overlooking the Arabian Sea lined with cafes, yoga centers, and Papanasam Beach.',
    bestTime: 'Oct to Mar',
    entryFee: 0,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2',
  },
  {
    _id: 'in-radhanagar',
    name: 'Radhanagar Beach',
    category: 'Beaches',
    state: 'Andaman & Nicobar',
    city: 'Swaraj Dweep',
    location: 'Havelock Island, Andaman',
    description: 'White-sand beach framed by lush forest and turquoise waters, widely rated among Asia’s finest beaches.',
    bestTime: 'Nov to Apr',
    entryFee: 0,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1506929562872-bb421503ef21',
  },

  // ==================== HILLS ====================
  {
    _id: 'in-munnar',
    name: 'Munnar Tea Gardens',
    category: 'Hills',
    state: 'Kerala',
    city: 'Munnar',
    location: 'Idukki District, Western Ghats',
    description: 'High-altitude hill station blanketed in rolling emerald tea plantations, Eravikulam viewpoints, and misty peaks.',
    bestTime: 'Sep to Mar',
    entryFee: 120,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1593693411515-c20261bcad6e',
  },
  {
    _id: 'in-coorg',
    name: 'Coorg (Abbey Falls & Raja Seat)',
    category: 'Hills',
    state: 'Karnataka',
    city: 'Madikeri',
    location: 'Kodagu District, Karnataka',
    description: 'Coffee-growing highlands known for misty hills, Abbey Falls, spice estates, and panoramic sunrise viewpoints.',
    bestTime: 'Oct to Mar',
    entryFee: 50,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb',
  },
  {
    _id: 'in-manali',
    name: 'Manali & Solang Valley',
    category: 'Hills',
    state: 'Himachal Pradesh',
    city: 'Manali',
    location: 'Kullu Valley, Himachal Pradesh',
    description: 'Alpine town along the Beas River offering snow views, cedar forests, paragliding, and gateway access to Rohtang.',
    bestTime: 'Mar to Jun, Dec to Feb',
    entryFee: 0,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23',
  },
  {
    _id: 'in-pangong',
    name: 'Pangong Tso Lake',
    category: 'Hills',
    state: 'Ladakh',
    city: 'Leh',
    location: 'Changthang Plateau, Ladakh',
    description: 'High-altitude saltwater lake at 4,225 m famed for shifting shades of blue against barren Himalayan ridges.',
    bestTime: 'May to Sep',
    entryFee: 20,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa',
  },
  {
    _id: 'in-darjeeling',
    name: 'Darjeeling & Tiger Hill',
    category: 'Hills',
    state: 'West Bengal',
    city: 'Darjeeling',
    location: 'Eastern Himalayas, West Bengal',
    description: 'Famed for its heritage Himalayan toy train, world-class tea estates, and sunrise views over Kanchenjunga.',
    bestTime: 'Oct to Dec, Mar to May',
    entryFee: 50,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1544634076-a90160ddf44c',
  },
  {
    _id: 'in-ooty',
    name: 'Ooty Botanical Gardens',
    category: 'Hills',
    state: 'Tamil Nadu',
    city: 'Udhagamandalam',
    location: 'Nilgiris District, Tamil Nadu',
    description: 'Lush terraced gardens, Nilgiri Mountain Railway rides, and cool eucalyptus-scented lake views.',
    bestTime: 'Oct to Jun',
    entryFee: 60,
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1589182373726-e4f658ab50f0',
  },
  {
    _id: 'in-shillong',
    name: 'Umiam Lake & Cherrapunji',
    category: 'Hills',
    state: 'Meghalaya',
    city: 'Shillong',
    location: 'East Khasi Hills, Meghalaya',
    description: 'Cloud-draped hills famous for living root bridges, Nohkalikai Falls, and crystal-clear canyons.',
    bestTime: 'Oct to Apr',
    entryFee: 30,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1571536802807-30451e3955d8',
  },

  // ==================== WILDLIFE ====================
  {
    _id: 'in-bandipur',
    name: 'Bandipur Tiger Reserve',
    category: 'Wildlife',
    state: 'Karnataka',
    city: 'Gundlupet',
    location: 'Chamarajanagar District, Karnataka',
    description: 'Part of the Nilgiri Biosphere Reserve offering jeep and bus safaris to spot tigers, elephants, and gaur.',
    bestTime: 'Oct to May',
    entryFee: 350,
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1548013146-72479768bada',
  },
  {
    _id: 'in-kaziranga',
    name: 'Kaziranga National Park',
    category: 'Wildlife',
    state: 'Assam',
    city: 'Golaghat',
    location: 'Brahmaputra Floodplains, Assam',
    description: 'UNESCO World Heritage wetland and grassland sanctuary home to two-thirds of the world’s one-horned rhinoceroses.',
    bestTime: 'Nov to Apr',
    entryFee: 100,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1581852017103-68ac65514cf7',
  },
  {
    _id: 'in-ranthambore',
    name: 'Ranthambore National Park',
    category: 'Wildlife',
    state: 'Rajasthan',
    city: 'Sawai Madhopur',
    location: 'Eastern Rajasthan',
    description: 'Renowned Bengal tiger reserve combining open lakes, dry deciduous forest, and an ancient hilltop fort.',
    bestTime: 'Oct to Apr',
    entryFee: 180,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1561731216-c3a4d99437d4',
  },
  {
    _id: 'in-gir',
    name: 'Gir National Park',
    category: 'Wildlife',
    state: 'Gujarat',
    city: 'Sasan Gir',
    location: 'Junagadh District, Gujarat',
    description: 'The only natural habitat of the Asiatic lion in the world, featuring rugged dry-forest jeep safaris.',
    bestTime: 'Dec to Mar',
    entryFee: 150,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d',
  },
];

const BUDGET_RATES = {
  Budget: { hotel: 900, food: 450, transport: 500, activity: 300 },
  Standard: { hotel: 2200, food: 900, transport: 1100, activity: 600 },
  Luxury: { hotel: 5500, food: 2000, transport: 2400, activity: 1500 },
};

const safeJsonParse = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
};

const getFavorites = () => safeJsonParse('favoritePlaceIds', []);
const getReviewsMap = () => safeJsonParse('placeReviewsMap', {});
const getPreferences = () => safeJsonParse('travelPreferences', { categories: {}, states: {}, searches: [] });

const recordPreference = ({ category, state, query }) => {
  const prefs = getPreferences();
  if (category && category !== 'All') {
    prefs.categories[category] = (prefs.categories[category] || 0) + 1;
  }
  if (state && state !== 'All') {
    prefs.states[state] = (prefs.states[state] || 0) + 1;
  }
  if (query && query.trim()) {
    const clean = query.trim().toLowerCase();
    prefs.searches = [clean, ...prefs.searches.filter((s) => s !== clean)].slice(0, 8);
  }
  localStorage.setItem('travelPreferences', JSON.stringify(prefs));
};

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const computeBudget = (style, days, travelers, entryFee = 0) => {
  const rates = BUDGET_RATES[style] || BUDGET_RATES.Standard;
  const safeDays = Math.max(1, Number(days) || 1);
  const safeTravelers = Math.max(1, Number(travelers) || 1);
  const rooms = Math.max(1, Math.ceil(safeTravelers / 2));

  const hotels = rates.hotel * rooms * safeDays;
  const food = rates.food * safeTravelers * safeDays;
  const transport = rates.transport * safeDays;
  const activities = (rates.activity + Number(entryFee || 0)) * safeTravelers;
  const total = hotels + food + transport + activities;

  return { hotels, food, transport, activities, total, perPerson: Math.round(total / safeTravelers) };
};

// ==================== STYLES ====================
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

  :root {
    --primary: #0A192F;
    --secondary: #172A45;
    --accent: #00B4D8;
    --accent-glow: rgba(0, 180, 216, 0.4);
    --text-main: #E2E8F0;
    --text-muted: #94A3B8;
    --glass-bg: rgba(23, 42, 69, 0.75);
    --glass-border: rgba(255, 255, 255, 0.1);
  }

  body { margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; background-color: var(--primary); color: var(--text-main); overflow-x: hidden; }
  .app-layout { display: flex; flex-direction: column; min-height: 100vh; }
  .navbar { position: sticky; top: 0; z-index: 1000; display: flex; justify-content: space-between; align-items: center; background: rgba(10, 25, 47, 0.85); backdrop-filter: blur(12px); border-bottom: 1px solid var(--glass-border); padding: 1.2rem 3rem; flex-wrap: wrap; gap: 1rem; }
  .nav-logo { font-size: 1.4rem; font-weight: 800; color: #fff; text-decoration: none; display: flex; align-items: center; gap: 10px; background: linear-gradient(135deg, #00B4D8, #90E0EF); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .nav-links { display: flex; gap: 1.25rem; align-items: center; flex-wrap: wrap; }
  .nav-links a, .nav-links button { color: var(--text-muted); text-decoration: none; font-weight: 500; transition: color 0.3s ease; display: flex; align-items: center; gap: 6px; background: none; border: none; cursor: pointer; font-family: inherit; font-size: 0.98rem; }
  .nav-links a:hover, .nav-links button:hover { color: var(--accent); }
  .login-nav-btn { background: transparent; border: 1px solid var(--accent) !important; color: var(--accent) !important; padding: 0.45rem 1.1rem; border-radius: 50px; font-weight: 600 !important; }
  .login-nav-btn:hover { background: var(--accent); color: var(--primary) !important; }
  .signup-nav-btn { background: linear-gradient(135deg, #00B4D8, #0077B6); color: white !important; padding: 0.55rem 1.3rem; border-radius: 50px; font-weight: 600 !important; box-shadow: 0 4px 15px var(--accent-glow); }
  .hero { position: relative; height: 70vh; display: flex; align-items: center; justify-content: center; text-align: center; background-size: cover; background-position: center; transition: background-image 1s ease-in-out; padding: 0 1rem; }
  .hero-overlay { position: absolute; inset: 0; background: linear-gradient(rgba(10,25,47,0.5), rgba(10,25,47,0.85)); }
  .hero-content { position: relative; max-width: 800px; z-index: 2; }
  .hero h1 { font-size: 3.3rem; font-weight: 800; margin-bottom: 1rem; line-height: 1.2; color: #fff; }
  .hero p { font-size: 1.15rem; color: var(--text-muted); margin-bottom: 2rem; }
  .explore-btn { background: var(--accent); color: #0A192F; border: none; padding: 0.9rem 2.3rem; font-size: 1rem; font-weight: 700; border-radius: 50px; cursor: pointer; box-shadow: 0 0 20px var(--accent-glow); }
  .main-container { max-width: 1300px; margin: 0 auto; padding: 2.5rem 2rem; flex: 1; width: 100%; box-sizing: border-box; }
  .section-heading { font-size: 1.45rem; font-weight: 700; color: #fff; margin: 0; display: flex; align-items: center; gap: 0.6rem; }
  .rec-header { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem; }
  .rec-section { background: rgba(0, 180, 216, 0.08); border: 1px solid rgba(0, 180, 216, 0.25); border-radius: 20px; padding: 1.5rem; margin-bottom: 2rem; }
  .filter-panel { display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap; background: var(--glass-bg); padding: 1.4rem; border-radius: 16px; border: 1px solid var(--glass-border); }
  .filter-panel input, .filter-panel select { flex: 1; min-width: 185px; background: rgba(10, 25, 47, 0.65); border: 1px solid var(--glass-border); padding: 0.85rem 1rem; border-radius: 10px; color: #fff; font-size: 0.98rem; outline: none; }
  .category-pills { display: flex; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 1.75rem; }
  .category-pill { background: var(--glass-bg); border: 1px solid var(--glass-border); color: var(--text-muted); padding: 0.5rem 1.1rem; border-radius: 999px; cursor: pointer; font-weight: 600; font-size: 0.9rem; transition: all 0.2s ease; }
  .category-pill.active, .category-pill:hover:not(:disabled) { background: var(--accent); color: var(--primary); border-color: var(--accent); }
  .category-pill:disabled { opacity: 0.45; cursor: not-allowed; }
  .stats-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; color: var(--text-muted); font-weight: 500; flex-wrap: wrap; gap: 0.75rem; }
  .preview-banner { background: rgba(0, 180, 216, 0.12); border: 1px solid rgba(0, 180, 216, 0.35); color: #90E0EF; padding: 0.75rem 1rem; border-radius: 10px; margin-bottom: 1.25rem; font-size: 0.92rem; }
  .destinations-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 1.75rem; }
  .destination-card { background: var(--glass-bg); border: 1px solid var(--glass-border); border-radius: 20px; overflow: hidden; transition: transform 0.35s ease, box-shadow 0.35s ease; cursor: pointer; display: flex; flex-direction: column; }
  .destination-card:hover { transform: translateY(-6px); box-shadow: 0 12px 30px rgba(0, 180, 216, 0.2); }
  .card-img-wrapper { position: relative; height: 210px; overflow: hidden; }
  .card-img-wrapper img { width: 100%; height: 100%; object-fit: cover; }
  .card-badge { position: absolute; top: 14px; right: 14px; background: rgba(10, 25, 47, 0.8); padding: 0.35rem 0.8rem; border-radius: 20px; font-size: 0.84rem; font-weight: 600; color: #fff; display: flex; align-items: center; gap: 4px; }
  .card-tag { position: absolute; top: 14px; left: 14px; background: rgba(0, 180, 216, 0.25); padding: 0.35rem 0.8rem; border-radius: 20px; font-size: 0.78rem; font-weight: 700; color: #90E0EF; }
  .card-body { padding: 1.4rem; display: flex; flex-direction: column; flex: 1; }
  .card-title { font-size: 1.2rem; font-weight: 700; margin: 0 0 0.4rem 0; color: #fff; }
  .card-location { color: var(--text-muted); font-size: 0.88rem; margin-bottom: 0.9rem; display: flex; align-items: center; gap: 6px; }
  .card-footer { display: flex; justify-content: space-between; align-items: center; margin-top: auto; padding-top: 0.9rem; border-top: 1px solid var(--glass-border); }
  .card-price { font-weight: 700; color: var(--accent); font-size: 1.05rem; }
  .explore-link { border: 1px solid var(--accent); color: var(--accent); padding: 0.45rem 1.05rem; border-radius: 20px; font-weight: 600; font-size: 0.86rem; }
  .details-container, .planner-panel, .dashboard-panel { background: var(--glass-bg); border: 1px solid var(--glass-border); border-radius: 24px; padding: 2.25rem; }
  .details-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 2.5rem; }
  @media(max-width: 900px) { .details-grid { grid-template-columns: 1fr; } }
  .details-main img { width: 100%; height: 390px; object-fit: cover; border-radius: 16px; margin-bottom: 1.5rem; }
  .info-box { background: rgba(10, 25, 47, 0.55); border: 1px solid var(--glass-border); padding: 1.5rem; border-radius: 16px; margin-bottom: 1.25rem; }
  .info-item { margin-bottom: 0.85rem; display: flex; justify-content: space-between; }
  .back-btn { background: transparent; border: 1px solid var(--glass-border); color: var(--text-main); padding: 0.5rem 1.2rem; border-radius: 20px; cursor: pointer; margin-bottom: 1.25rem; font-weight: 600; display: inline-flex; align-items: center; gap: 8px; }
  .review-card { background: rgba(10, 25, 47, 0.6); border: 1px solid var(--glass-border); border-radius: 14px; padding: 1rem 1.2rem; margin-bottom: 0.9rem; }
  .review-photo { width: 100%; max-height: 260px; object-fit: cover; border-radius: 10px; margin-top: 0.75rem; }
  .map-link-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: 100%; box-sizing: border-box; margin-top: 0.75rem; padding: 0.8rem 1rem; border-radius: 10px; border: 1px solid var(--accent); color: var(--accent); text-decoration: none; font-weight: 700; }
  .map-link-btn:hover { background: var(--accent); color: var(--primary); }
  .budget-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.75rem; margin: 1rem 0; }
  .budget-cell { background: rgba(23, 42, 69, 0.75); border: 1px solid var(--glass-border); border-radius: 10px; padding: 0.75rem; }
  .itinerary-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.25rem; margin-top: 1.5rem; }
  .day-card { background: rgba(10, 25, 47, 0.65); border: 1px solid var(--glass-border); border-radius: 16px; padding: 1.25rem; }
  .tab-row { display: flex; gap: 0.75rem; margin-bottom: 1.25rem; flex-wrap: wrap; }
  .tab-btn { background: rgba(10, 25, 47, 0.6); border: 1px solid var(--glass-border); color: var(--text-muted); padding: 0.55rem 1.2rem; border-radius: 10px; cursor: pointer; font-weight: 600; }
  .tab-btn.active { background: var(--accent); color: var(--primary); border-color: var(--accent); }
  .dashboard-table { width: 100%; border-collapse: collapse; margin-top: 0.5rem; }
  .dashboard-table th, .dashboard-table td { padding: 0.9rem; text-align: left; border-bottom: 1px solid var(--glass-border); }
  .dashboard-table th { color: var(--accent); }
  .form-card { background: var(--glass-bg); border: 1px solid var(--glass-border); padding: 2.25rem; border-radius: 20px; max-width: 600px; margin: 0 auto; }
  .form-group { margin-bottom: 1rem; display: flex; flex-direction: column; gap: 0.35rem; }
  .form-group label { font-weight: 600; color: var(--text-main); font-size: 0.92rem; }
  .form-group input, .form-group textarea, .form-group select { background: rgba(10, 25, 47, 0.85); border: 1px solid var(--glass-border); padding: 0.75rem; border-radius: 10px; color: #fff; font-size: 0.96rem; outline: none; }
  .btn-primary { background: var(--accent); color: var(--primary); border: none; padding: 0.85rem; border-radius: 10px; font-weight: 700; cursor: pointer; width: 100%; }
  .assistant-fab { position: fixed; right: 24px; bottom: 24px; z-index: 1200; background: linear-gradient(135deg, #00B4D8, #0077B6); color: #0A192F; border: none; border-radius: 999px; padding: 0.9rem 1.35rem; font-weight: 800; cursor: pointer; box-shadow: 0 10px 25px var(--accent-glow); }
  .assistant-drawer { position: fixed; right: 24px; bottom: 84px; width: 350px; max-width: calc(100vw - 32px); z-index: 1200; background: #0d213d; border: 1px solid rgba(0, 180, 216, 0.45); border-radius: 20px; overflow: hidden; box-shadow: 0 18px 40px rgba(0,0,0,0.45); }
  .assistant-header { padding: 0.9rem 1.1rem; background: rgba(0, 180, 216, 0.16); display: flex; justify-content: space-between; align-items: center; font-weight: 700; color: #fff; }
  .assistant-messages { max-height: 290px; overflow-y: auto; padding: 1rem; display: flex; flex-direction: column; gap: 0.65rem; }
  .msg-user { align-self: flex-end; background: var(--accent); color: var(--primary); padding: 0.6rem 0.85rem; border-radius: 14px 14px 4px 14px; font-size: 0.9rem; font-weight: 600; max-width: 85%; }
  .msg-bot { align-self: flex-start; background: rgba(23, 42, 69, 0.95); border: 1px solid var(--glass-border); color: var(--text-main); padding: 0.65rem 0.85rem; border-radius: 14px 14px 14px 4px; font-size: 0.88rem; line-height: 1.45; max-width: 90%; }
  .assistant-form { display: flex; gap: 0.5rem; padding: 0.75rem; border-top: 1px solid var(--glass-border); }
  .assistant-form input { flex: 1; background: rgba(10, 25, 47, 0.85); border: 1px solid var(--glass-border); border-radius: 10px; padding: 0.6rem 0.75rem; color: #fff; outline: none; }
  .footer { background: rgba(5, 13, 25, 0.95); border-top: 1px solid var(--glass-border); padding: 2.5rem 2rem 1.5rem; margin-top: auto; text-align: center; color: var(--text-muted); }
`;

// ==================== ICONS ====================
const GlobeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
);
const MapPinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
);
const StarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
);
const HeartIcon = ({ filled }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
);
const ArrowLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
);

// ==================== SHARED COMPONENTS ====================
function Navbar({ isLoggedIn, onLogout }) {
  const favCount = getFavorites().length;
  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo"><GlobeIcon /> Tourist Places Explorer</Link>
      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/planner">Trip Planner</Link>
        {isLoggedIn ? (
          <>
            <Link to="/dashboard" style={{ color: 'var(--accent)', fontWeight: 600 }}>Dashboard ({favCount})</Link>
            <button onClick={onLogout} className="login-nav-btn">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-nav-btn">Login</Link>
            <Link to="/signup" className="signup-nav-btn">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <h3>Tourist Places Explorer</h3>
      <p>Smart itineraries, budget estimates, photo reviews, recommendations, and travel assistance.</p>
      <p>&copy; 2026 Tourist Places Explorer. All rights reserved.</p>
    </footer>
  );
}

function DestinationCard({ place, onPreferenceChange }) {
  const navigate = useNavigate();
  const isFav = getFavorites().includes(place._id);

  const handleOpen = () => {
    recordPreference({ category: place.category, state: place.state });
    if (onPreferenceChange) onPreferenceChange();
    navigate(`/places/${place._id}`);
  };

  return (
    <div className="destination-card" onClick={handleOpen}>
      <div className="card-img-wrapper">
        <img src={place.image || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e'} alt={place.name} />
        <span className="card-tag">{place.category || 'Heritage'}</span>
        <span className="card-badge"><StarIcon /> {place.rating || '0'}</span>
      </div>
      <div className="card-body">
        <h3 className="card-title">{place.name}</h3>
        <p className="card-location"><MapPinIcon /> {place.location || `${place.city}, ${place.state}`}</p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.25rem', flex: 1 }}>
          {place.description ? place.description.substring(0, 85) + '...' : 'Explore amazing heritage and landscape.'}
        </p>
        <div className="card-footer">
          <span className="card-price">₹{place.entryFee || 0}</span>
          <span className="explore-link">{isFav ? 'Saved' : 'Explore More'}</span>
        </div>
      </div>
    </div>
  );
}

function BudgetCalculatorCard({ defaultEntryFee = 0, destinationName = 'Trip' }) {
  const [style, setStyle] = useState('Standard');
  const [days, setDays] = useState(3);
  const [travelers, setTravelers] = useState(2);

  const estimate = useMemo(
    () => computeBudget(style, days, travelers, defaultEntryFee),
    [style, days, travelers, defaultEntryFee]
  );

  return (
    <div className="info-box">
      <h3 style={{ marginTop: 0, color: 'var(--accent)' }}>Travel Budget Calculator</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', marginTop: 0 }}>
        Estimated costs for {destinationName} (includes ₹{defaultEntryFee} entry/person).
      </p>
      <div className="form-group">
        <label>Style</label>
        <select value={style} onChange={(e) => setStyle(e.target.value)}>
          <option value="Budget">Budget</option>
          <option value="Standard">Standard</option>
          <option value="Luxury">Luxury</option>
        </select>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
        <div className="form-group">
          <label>Days</label>
          <input type="number" min="1" max="30" value={days} onChange={(e) => setDays(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Travelers</label>
          <input type="number" min="1" max="20" value={travelers} onChange={(e) => setTravelers(e.target.value)} />
        </div>
      </div>
      <div className="budget-grid">
        <div className="budget-cell"><small style={{ color: 'var(--text-muted)' }}>Hotels</small><br /><strong>₹{estimate.hotels}</strong></div>
        <div className="budget-cell"><small style={{ color: 'var(--text-muted)' }}>Food</small><br /><strong>₹{estimate.food}</strong></div>
        <div className="budget-cell"><small style={{ color: 'var(--text-muted)' }}>Transport</small><br /><strong>₹{estimate.transport}</strong></div>
        <div className="budget-cell"><small style={{ color: 'var(--text-muted)' }}>Activities</small><br /><strong>₹{estimate.activities}</strong></div>
      </div>
      <div className="info-item" style={{ marginBottom: 0 }}>
        <span>Total Estimate:</span>
        <strong style={{ color: 'var(--accent)' }}>₹{estimate.total} (₹{estimate.perPerson}/person)</strong>
      </div>
    </div>
  );
}

function AITravelAssistant({ catalog }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Ask me for beach, hill, heritage, or wildlife picks across India, best seasons, or a 3-day budget estimate.',
    },
  ]);

  const buildReply = (question) => {
    const q = question.toLowerCase();
    const matchedCat = CATEGORIES.find((c) => c !== 'All' && q.includes(c.toLowerCase()));
    const matches = matchedCat
      ? catalog.filter((p) => (p.category || 'Heritage') === matchedCat)
      : catalog.filter((p) => q.includes(p.state.toLowerCase()) || q.includes(p.name.toLowerCase().split(' ')[0]));

    if (q.includes('budget') || q.includes('cost') || q.includes('fee')) {
      const est = computeBudget('Standard', 3, 2, 100);
      return `A 3-day Standard trip for 2 travelers averages about ₹${est.total} total (₹${est.perPerson}/person) including entry fees.`;
    }
    if (matches.length > 0) {
      const names = matches.slice(0, 2).map((p) => `${p.name} (best: ${p.bestTime}, ₹${p.entryFee})`).join(' and ');
      return `Top matches: ${names}. Open any card to inspect reviews or build an itinerary in Trip Planner.`;
    }
    return 'Try asking about Beaches, Heritage, Hills, Wildlife, state names like Karnataka/Kerala/Rajasthan, or 3-day budget estimates.';
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input.trim();
    setMessages((prev) => [...prev, { sender: 'user', text }, { sender: 'bot', text: buildReply(text) }]);
    setInput('');
  };

  return (
    <>
      {open && (
        <div className="assistant-drawer">
          <div className="assistant-header">
            <span>AI Travel Assistant</span>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.1rem' }}>x</button>
          </div>
          <div className="assistant-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={m.sender === 'user' ? 'msg-user' : 'msg-bot'}>{m.text}</div>
            ))}
          </div>
          <form className="assistant-form" onSubmit={handleSend}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about places or budget..." />
            <button type="submit" style={{ background: 'var(--accent)', color: 'var(--primary)', border: 'none', borderRadius: '10px', padding: '0 0.85rem', fontWeight: 700, cursor: 'pointer' }}>Send</button>
          </form>
        </div>
      )}
      <button type="button" className="assistant-fab" onClick={() => setOpen((o) => !o)}>
        {open ? 'Close Assistant' : 'AI Assistant'}
      </button>
    </>
  );
}

// ==================== PAGES ====================
function Home({ catalog, usingFallback, prefTick, onPreferenceChange }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [maxFee, setMaxFee] = useState('');
  const [sortBy, setSortBy] = useState('Default');
  const [heroIndex, setHeroIndex] = useState(0);
  const [recommendations, setRecommendations] = useState([]);

  const heroImages = [
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e',
    'https://images.unsplash.com/photo-1524492412937-b28074a5d7da',
    'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2',
    'https://images.unsplash.com/photo-1548013146-72479768bada',
  ];

  useEffect(() => {
    const timer = setInterval(() => setHeroIndex((prev) => (prev + 1) % heroImages.length), 4000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  useEffect(() => {
    if (searchTerm || selectedState !== 'All' || selectedCategory !== 'All') {
      recordPreference({ category: selectedCategory, state: selectedState, query: searchTerm });
      onPreferenceChange();
    }
  }, [searchTerm, selectedState, selectedCategory, onPreferenceChange]);

  const stateOptions = useMemo(
    () => ['All', ...Array.from(new Set(catalog.map((p) => p.state).filter(Boolean))).sort()],
    [catalog]
  );

  useEffect(() => {
    const prefs = getPreferences();
    const favs = new Set(getFavorites());
    const ranked = [...catalog]
      .map((place) => {
        let score = Number(place.rating || 0);
        score += (prefs.categories[place.category] || 0) * 2.5;
        score += (prefs.states[place.state] || 0) * 2;
        if (favs.has(place._id)) score += 3;
        if (prefs.searches.some((q) => place.name.toLowerCase().includes(q))) score += 2;
        return { place, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.place);

    setRecommendations(ranked);
  }, [catalog, prefTick]);

  const filteredPlaces = useMemo(() => {
    let data = [...catalog];
    if (searchTerm) data = data.filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    if (selectedState !== 'All') data = data.filter((p) => p.state === selectedState);
    if (selectedCategory !== 'All') data = data.filter((p) => (p.category || 'Heritage') === selectedCategory);
    if (maxFee !== '') data = data.filter((p) => Number(p.entryFee || 0) <= Number(maxFee));
    if (sortBy === 'rating') data.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (sortBy === 'feeLow') data.sort((a, b) => (a.entryFee || 0) - (b.entryFee || 0));
    else if (sortBy === 'alphabetical') data.sort((a, b) => a.name.localeCompare(b.name));
    return data;
  }, [catalog, searchTerm, selectedState, selectedCategory, maxFee, sortBy]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedState('All');
    setSelectedCategory('All');
    setMaxFee('');
    setSortBy('Default');
  };

  const handleResetPreferences = () => {
    localStorage.removeItem('travelPreferences');
    onPreferenceChange();
  };

  const filtersActive =
    Boolean(searchTerm) ||
    selectedState !== 'All' ||
    selectedCategory !== 'All' ||
    maxFee !== '' ||
    sortBy !== 'Default';

  return (
    <div className="app-layout">
      <header className="hero" style={{ backgroundImage: `url(${heroImages[heroIndex]})` }}>
        <div className="hero-overlay" />
        <div className="hero-content">
          <h1>Explore India's Most Beautiful Destinations</h1>
          <p>Discover heritage, beaches, mountains, wildlife, smart itineraries, and budget estimates.</p>
          <button className="explore-btn" onClick={() => window.scrollTo({ top: 540, behavior: 'smooth' })}>Start Exploring</button>
        </div>
      </header>

      <div className="main-container">
        

        {recommendations.length > 0 && (
          <section className="rec-section">
            <div className="rec-header">
              <h2 className="section-heading">Recommended For You</h2>
              <button
                type="button"
                className="category-pill"
                onClick={handleResetPreferences}
              >
                Reset Preferences
              </button>
            </div>
            <div className="destinations-grid">
              {recommendations.map((place) => (
                <DestinationCard key={`rec-${place._id}`} place={place} onPreferenceChange={onPreferenceChange} />
              ))}
            </div>
          </section>
        )}

        <div className="filter-panel">
          <input type="text" placeholder="Search by place name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          <select value={selectedState} onChange={(e) => setSelectedState(e.target.value)}>
            {stateOptions.map((st) => (
              <option key={st} value={st}>{st === 'All' ? 'All States' : st}</option>
            ))}
          </select>
          <input type="number" min="0" placeholder="Max Entry Fee (₹)" value={maxFee} onChange={(e) => setMaxFee(e.target.value)} />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="Default">Sort By</option>
            <option value="rating">Highest Rating</option>
            <option value="feeLow">Lowest Entry Fee</option>
            <option value="alphabetical">Alphabetical (A–Z)</option>
          </select>
        </div>

        <div className="category-pills">
          {CATEGORIES.map((cat) => (
            <button key={cat} type="button" className={`category-pill ${selectedCategory === cat ? 'active' : ''}`} onClick={() => setSelectedCategory(cat)}>
              {cat}
            </button>
          ))}
          <button
            type="button"
            className="category-pill"
            onClick={handleResetFilters}
            disabled={!filtersActive}
          >
            Reset Filters
          </button>
        </div>

        <div className="stats-bar">
          <span>Showing destinations</span>
          <strong>Total Places Available: {filteredPlaces.length}</strong>
        </div>

        <div className="destinations-grid">
          {filteredPlaces.map((place) => (
            <DestinationCard key={place._id} place={place} onPreferenceChange={onPreferenceChange} />
          ))}
        </div>
      </div>
    </div>
  );
}

function TripPlanner({ catalog }) {
  const [stateFilter, setStateFilter] = useState('All');
  const [days, setDays] = useState(3);
  const [travelers, setTravelers] = useState(2);
  const [style, setStyle] = useState('Standard');

  const stateOptions = useMemo(
    () => ['All', ...Array.from(new Set(catalog.map((p) => p.state).filter(Boolean))).sort()],
    [catalog]
  );

  const pool = useMemo(() => {
    const matches = stateFilter === 'All' ? catalog : catalog.filter((p) => p.state === stateFilter);
    return matches.length > 0 ? matches : catalog;
  }, [catalog, stateFilter]);

  const totalDays = Math.max(1, Math.min(7, Number(days) || 1));
  const avgFee = Math.round(pool.reduce((sum, p) => sum + Number(p.entryFee || 0), 0) / Math.max(1, pool.length));
  const budget = computeBudget(style, totalDays, travelers, avgFee);

  const plan = Array.from({ length: totalDays }, (_, idx) => {
    const morning = pool[idx % pool.length];
    const afternoon = pool[(idx + 1) % pool.length];
    const evening = pool[(idx + 2) % pool.length];
    return { day: idx + 1, morning, afternoon, evening };
  });

  return (
    <div className="main-container">
      <div className="planner-panel">
        <h1 style={{ marginTop: 0 }}>Smart Trip Planner</h1>
        <p style={{ color: 'var(--text-muted)' }}>Generates a day-wise itinerary and group budget estimate from your available places.</p>

        <div className="filter-panel">
          <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}>
            {stateOptions.map((st) => (
              <option key={st} value={st}>{st === 'All' ? 'All States' : st}</option>
            ))}
          </select>
          <input type="number" min="1" max="7" value={days} onChange={(e) => setDays(e.target.value)} placeholder="Days" />
          <input type="number" min="1" max="20" value={travelers} onChange={(e) => setTravelers(e.target.value)} placeholder="Travelers" />
          <select value={style} onChange={(e) => setStyle(e.target.value)}>
            <option value="Budget">Budget</option>
            <option value="Standard">Standard</option>
            <option value="Luxury">Luxury</option>
          </select>
        </div>

        <div className="budget-grid">
          <div className="budget-cell">Hotels: <strong>₹{budget.hotels}</strong></div>
          <div className="budget-cell">Food: <strong>₹{budget.food}</strong></div>
          <div className="budget-cell">Transport: <strong>₹{budget.transport}</strong></div>
          <div className="budget-cell">Activities & Entry: <strong>₹{budget.activities} (Total ₹{budget.total})</strong></div>
        </div>

        <div className="itinerary-grid">
          {plan.map((item) => (
            <div key={item.day} className="day-card">
              <h3 style={{ marginTop: 0, color: 'var(--accent)' }}>Day {item.day}</h3>
              <p><strong>Morning:</strong> {item.morning?.name}</p>
              <p><strong>Afternoon:</strong> {item.afternoon?.name}</p>
              <p style={{ marginBottom: 0 }}><strong>Evening:</strong> {item.evening?.name} ({item.evening?.bestTime})</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Login({ onAuthSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const handleLogin = (e) => {
    e.preventDefault();
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userEmail', email);
    onAuthSuccess();
    navigate('/dashboard');
  };
  return (
    <div className="main-container">
      <div className="form-card">
        <h2 style={{ textAlign: 'center' }}>User Login</h2>
        <form onSubmit={handleLogin}>
          <div className="form-group"><label>Email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <div className="form-group"><label>Password</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
          <button type="submit" className="btn-primary">Login to Dashboard</button>
        </form>
      </div>
    </div>
  );
}

function SignUp({ onAuthSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const handleSignUp = (e) => {
    e.preventDefault();
    if (name && email && password) {
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userEmail', email);
      onAuthSuccess();
      navigate('/dashboard');
    }
  };
  return (
    <div className="main-container">
      <div className="form-card">
        <h2 style={{ textAlign: 'center' }}>Create Account</h2>
        <form onSubmit={handleSignUp}>
          <div className="form-group"><label>Full Name</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} required /></div>
          <div className="form-group"><label>Email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <div className="form-group"><label>Password</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
          <button type="submit" className="btn-primary">Sign Up</button>
        </form>
      </div>
    </div>
  );
}

function PlaceDetails({ catalog, onFavoritesChange }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [place, setPlace] = useState(null);
  const [userRating, setUserRating] = useState(5);
  const [isFavorite, setIsFavorite] = useState(() => getFavorites().includes(id));
  const [reviews, setReviews] = useState(() => getReviewsMap()[id] || []);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewPhotoFile, setReviewPhotoFile] = useState(null);

  useEffect(() => {
    setIsFavorite(getFavorites().includes(id));
    setReviews(getReviewsMap()[id] || []);
    const found = catalog.find((p) => p._id === id) || null;
    setPlace(found);
    axios.get(`${API_BASE}/${id}`).then((res) => { if (res.data) setPlace(res.data); }).catch(() => {});
  }, [id, catalog]);

  const handleToggleFavorite = () => {
    const current = getFavorites();
    const updated = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    localStorage.setItem('favoritePlaceIds', JSON.stringify(updated));
    setIsFavorite(updated.includes(id));
    onFavoritesChange();
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewComment.trim()) return;

    let photoUrl = '';
    if (reviewPhotoFile) {
      photoUrl = await fileToDataUrl(reviewPhotoFile);
    }

    const nextReview = {
      id: Date.now(),
      author: reviewerName.trim(),
      rating: Number(userRating),
      comment: reviewComment.trim(),
      photo: photoUrl,
      createdAt: new Date().toLocaleDateString(),
    };

    const map = getReviewsMap();
    const updatedList = [nextReview, ...(map[id] || [])];
    map[id] = updatedList;
    localStorage.setItem('placeReviewsMap', JSON.stringify(map));
    setReviews(updatedList);

    try {
      const formData = new FormData();
      formData.append('rating', String(userRating));
      formData.append('author', nextReview.author);
      formData.append('comment', nextReview.comment);
      if (reviewPhotoFile) formData.append('photo', reviewPhotoFile);
      const res = await axios.post(`${API_BASE}/${id}/rate`, formData);
      if (res.data?.place) setPlace(res.data.place);
    } catch {
      // Offline local persistence already succeeded
    }

    setReviewerName('');
    setReviewComment('');
    setReviewPhotoFile(null);
  };

  if (!place) return <div className="main-container"><p>Destination not found.</p></div>;

  const mapQuery = encodeURIComponent(`${place.name}, ${place.location || `${place.city}, ${place.state}`}`);

  return (
    <div className="main-container">
      <button className="back-btn" onClick={() => navigate(-1)}><ArrowLeftIcon /> Back</button>
      <div className="details-container">
        <div className="details-grid">
          <div className="details-main">
            <img src={place.image || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e'} alt={place.name} />
            <h1 style={{ marginTop: 0 }}>{place.name}</h1>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>{place.description}</p>

            <h3 style={{ color: 'var(--accent)', marginTop: '2rem' }}>Ratings & Reviews with Photos ({reviews.length})</h3>
            <form onSubmit={handleAddReview} className="info-box">
              <div className="form-group"><label>Your Name</label><input value={reviewerName} onChange={(e) => setReviewerName(e.target.value)} required /></div>
              <div className="form-group">
                <label>Rating</label>
                <select value={userRating} onChange={(e) => setUserRating(e.target.value)}>
                  <option value="5">5 - Excellent</option>
                  <option value="4">4 - Good</option>
                  <option value="3">3 - Average</option>
                  <option value="2">2 - Poor</option>
                  <option value="1">1 - Terrible</option>
                </select>
              </div>
              <div className="form-group"><label>Review</label><textarea rows="2" value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} required /></div>
              <div className="form-group"><label>Upload Photo (Optional)</label><input type="file" accept="image/*" onChange={(e) => setReviewPhotoFile(e.target.files?.[0] || null)} /></div>
              <button type="submit" className="btn-primary">Submit Review</button>
            </form>

            {reviews.map((rev) => (
              <div key={rev.id} className="review-card">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{rev.author}</strong>
                  <span style={{ color: 'var(--accent)' }}>{rev.rating} / 5 - {rev.createdAt}</span>
                </div>
                <p style={{ margin: '0.45rem 0 0', color: 'var(--text-muted)' }}>{rev.comment}</p>
                {rev.photo && <img src={rev.photo} alt={`${rev.author} review`} className="review-photo" />}
              </div>
            ))}
          </div>

          <div>
            <div className="info-box">
              <h3 style={{ marginTop: 0, color: 'var(--accent)' }}>Trip Overview</h3>
              <div className="info-item"><span>Category:</span><strong>{place.category || 'Heritage'}</strong></div>
              <div className="info-item"><span>State:</span><strong>{place.state}</strong></div>
              <div className="info-item"><span>Best Time:</span><strong>{place.bestTime}</strong></div>
              <div className="info-item"><span>Entry Fee:</span><strong>₹{place.entryFee}</strong></div>
              <button type="button" className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} onClick={handleToggleFavorite}>
                <HeartIcon filled={isFavorite} /> {isFavorite ? 'Saved in Favorites' : 'Save to Favorites'}
              </button>
              <a className="map-link-btn" href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer">
                <MapPinIcon /> Open in Google Maps
              </a>
            </div>

            <BudgetCalculatorCard defaultEntryFee={place.entryFee || 0} destinationName={place.name} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ catalog, favTick, onRefresh }) {
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate();
  const favoriteIds = getFavorites();
  const visiblePlaces = activeTab === 'favorites' ? catalog.filter((p) => favoriteIds.includes(p._id)) : catalog;

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this tourist place?')) return;
    try { await axios.delete(`${API_BASE}/${id}`); } catch {}
    onRefresh();
  };

  return (
    <div className="main-container">
      <div className="dashboard-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <h2 style={{ margin: 0 }}>Dashboard</h2>
          <button className="explore-btn" onClick={() => navigate('/dashboard/add')}>+ Add Tourist Place</button>
        </div>
        <div className="tab-row" style={{ marginTop: '1rem' }}>
          <button className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>All Places ({catalog.length})</button>
          <button className={`tab-btn ${activeTab === 'favorites' ? 'active' : ''}`} onClick={() => setActiveTab('favorites')}>Saved Favorites ({favoriteIds.length + favTick * 0})</button>
        </div>
        <table className="dashboard-table">
          <thead><tr><th>Name</th><th>Category</th><th>State</th><th>Rating</th><th>Actions</th></tr></thead>
          <tbody>
            {visiblePlaces.map((place) => (
              <tr key={place._id}>
                <td><strong>{place.name}</strong></td>
                <td>{place.category || 'Heritage'}</td>
                <td>{place.state}</td>
                <td><StarIcon /> {place.rating || 0}</td>
                <td>
                  <button onClick={() => navigate(`/dashboard/edit/${place._id}`)} style={{ marginRight: 6 }}>Edit</button>
                  <button onClick={() => handleDelete(place._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AddPlace({ onRefresh }) {
  const [formData, setFormData] = useState({ name: '', category: 'Heritage', state: '', city: '', description: '', bestTime: '', entryFee: '', location: '' });
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile) return setError('Please select an image.');
    const data = new FormData();
    Object.entries(formData).forEach(([k, v]) => data.append(k, v));
    data.append('image', imageFile);
    try {
      await axios.post(API_BASE, data);
      onRefresh();
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add place.');
    }
  };

  return (
    <div className="main-container">
      <div className="form-card">
        <h2 style={{ textAlign: 'center' }}>Add Tourist Place</h2>
        {error && <p style={{ color: '#ff8080', textAlign: 'center' }}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label>Name</label><input onChange={(e) => setFormData({ ...formData, name: e.target.value })} required /></div>
          <div className="form-group">
            <label>Category</label>
            <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
              <option value="Heritage">Heritage</option><option value="Beaches">Beaches</option><option value="Hills">Hills</option><option value="Wildlife">Wildlife</option>
            </select>
          </div>
          <div className="form-group"><label>State</label><input onChange={(e) => setFormData({ ...formData, state: e.target.value })} required /></div>
          <div className="form-group"><label>City</label><input onChange={(e) => setFormData({ ...formData, city: e.target.value })} required /></div>
          <div className="form-group"><label>Image</label><input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} required /></div>
          <div className="form-group"><label>Description</label><textarea rows="3" onChange={(e) => setFormData({ ...formData, description: e.target.value })} required /></div>
          <div className="form-group"><label>Best Time</label><input onChange={(e) => setFormData({ ...formData, bestTime: e.target.value })} required /></div>
          <div className="form-group"><label>Entry Fee (₹)</label><input type="number" onChange={(e) => setFormData({ ...formData, entryFee: e.target.value })} required /></div>
          <div className="form-group"><label>Location</label><input onChange={(e) => setFormData({ ...formData, location: e.target.value })} required /></div>
          <button type="submit" className="btn-primary">Submit Place</button>
        </form>
      </div>
    </div>
  );
}

function EditPlace({ catalog, onRefresh }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', category: 'Heritage', state: '', city: '', description: '', bestTime: '', entryFee: 0, location: '' });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    const existing = catalog.find((p) => p._id === id);
    if (existing) setFormData({ category: 'Heritage', ...existing });
  }, [id, catalog]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    const data = new FormData();
    ['name', 'category', 'state', 'city', 'description', 'bestTime', 'entryFee', 'location'].forEach((k) => data.append(k, formData[k] ?? ''));
    if (imageFile) data.append('image', imageFile);
    try {
      await axios.put(`${API_BASE}/${id}`, data);
      onRefresh();
      navigate('/dashboard');
    } catch {}
  };

  return (
    <div className="main-container">
      <div className="form-card">
        <h2 style={{ textAlign: 'center' }}>Edit Tourist Place</h2>
        <form onSubmit={handleUpdate}>
          <div className="form-group"><label>Name</label><input value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></div>
          <div className="form-group">
            <label>Category</label>
            <select value={formData.category || 'Heritage'} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
              <option value="Heritage">Heritage</option><option value="Beaches">Beaches</option><option value="Hills">Hills</option><option value="Wildlife">Wildlife</option>
            </select>
          </div>
          <div className="form-group"><label>State</label><input value={formData.state || ''} onChange={(e) => setFormData({ ...formData, state: e.target.value })} /></div>
          <div className="form-group"><label>City</label><input value={formData.city || ''} onChange={(e) => setFormData({ ...formData, city: e.target.value })} /></div>
          <div className="form-group"><label>New Image</label><input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} /></div>
          <div className="form-group"><label>Description</label><textarea rows="3" value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} /></div>
          <div className="form-group"><label>Best Time</label><input value={formData.bestTime || ''} onChange={(e) => setFormData({ ...formData, bestTime: e.target.value })} /></div>
          <div className="form-group"><label>Entry Fee</label><input type="number" value={formData.entryFee || 0} onChange={(e) => setFormData({ ...formData, entryFee: e.target.value })} /></div>
          <div className="form-group"><label>Location</label><input value={formData.location || ''} onChange={(e) => setFormData({ ...formData, location: e.target.value })} /></div>
          <button type="submit" className="btn-primary">Update Place</button>
        </form>
      </div>
    </div>
  );
}

// ==================== ROOT APP ====================
export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('isLoggedIn') === 'true');
  const [catalog, setCatalog] = useState(FALLBACK_PLACES);
  const [usingFallback, setUsingFallback] = useState(true);
  const [favTick, setFavTick] = useState(0);
  const [prefTick, setPrefTick] = useState(0);

  const loadCatalog = useCallback(async () => {
    try {
      const res = await axios.get(API_BASE);
      if (Array.isArray(res.data) && res.data.length >= FALLBACK_PLACES.length) {
        setCatalog(res.data);
        setUsingFallback(false);
        return;
      }
    } catch {}
    setCatalog(FALLBACK_PLACES);
    setUsingFallback(true);
  }, []);

  useEffect(() => { loadCatalog(); }, [loadCatalog]);

  const syncAuth = () => setIsLoggedIn(localStorage.getItem('isLoggedIn') === 'true');
  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    setIsLoggedIn(false);
  };
  const bumpPreferences = useCallback(() => setPrefTick((t) => t + 1), []);

  return (
    <>
      <style>{styles}</style>
      <Router>
        <div className="app-layout">
          <Navbar isLoggedIn={isLoggedIn} onLogout={handleLogout} />
          <Routes>
            <Route path="/" element={<Home catalog={catalog} usingFallback={usingFallback} prefTick={prefTick} onPreferenceChange={bumpPreferences} />} />
            <Route path="/planner" element={<TripPlanner catalog={catalog} />} />
            <Route path="/login" element={<Login onAuthSuccess={syncAuth} />} />
            <Route path="/signup" element={<SignUp onAuthSuccess={syncAuth} />} />
            <Route path="/places/:id" element={<PlaceDetails catalog={catalog} onFavoritesChange={() => { setFavTick((t) => t + 1); bumpPreferences(); }} />} />
            <Route path="/dashboard" element={<Dashboard catalog={catalog} favTick={favTick} onRefresh={loadCatalog} />} />
            <Route path="/dashboard/add" element={<AddPlace onRefresh={loadCatalog} />} />
            <Route path="/dashboard/edit/:id" element={<EditPlace catalog={catalog} onRefresh={loadCatalog} />} />
          </Routes>
          <AITravelAssistant catalog={catalog} />
          <Footer />
        </div>
      </Router>
    </>
  );
}