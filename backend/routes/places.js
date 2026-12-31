const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure Multer for place & review photo uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`),
});
const upload = multer({ storage });

// Reuse the Place model defined in seed.js (or create it if not yet registered)
const reviewSchema = new mongoose.Schema(
  {
    author: { type: String, required: true, trim: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, required: true, trim: true },
    photo: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const placeSchema = new mongoose.Schema(
  {
    slug: { type: String, unique: true, sparse: true, index: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Beaches', 'Heritage', 'Hills', 'Wildlife'],
      default: 'Heritage',
    },
    state: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    bestTime: { type: String, required: true, trim: true },
    entryFee: { type: Number, default: 0 },
    rating: { type: Number, default: 4.5 },
    image: { type: String, default: '' },
    reviews: { type: [reviewSchema], default: [] },
  },
  { timestamps: true }
);

const Place = mongoose.models.Place || mongoose.model('Place', placeSchema);

// Helper to find by Mongo _id or custom slug
const findPlaceByIdOrSlug = async (id) => {
  if (mongoose.Types.ObjectId.isValid(id)) {
    const byId = await Place.findById(id);
    if (byId) return byId;
  }
  return Place.findOne({ slug: id });
};

// GET all places
router.get('/', async (req, res) => {
  try {
    const places = await Place.find().sort({ createdAt: -1 });
    res.json(places);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load places', error: err.message });
  }
});

// GET single place
router.get('/:id', async (req, res) => {
  try {
    const place = await findPlaceByIdOrSlug(req.params.id);
    if (!place) return res.status(404).json({ message: 'Place not found' });
    res.json(place);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load place', error: err.message });
  }
});

// POST new place
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const imageUrl = req.file ? `http://localhost:5002/uploads/${req.file.filename}` : req.body.image || '';
    const newPlace = await Place.create({
      ...req.body,
      entryFee: Number(req.body.entryFee || 0),
      rating: Number(req.body.rating || 4.5),
      image: imageUrl,
    });
    res.status(201).json(newPlace);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create place', error: err.message });
  }
});

// PUT update place
router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const place = await findPlaceByIdOrSlug(req.params.id);
    if (!place) return res.status(404).json({ message: 'Place not found' });

    const updates = { ...req.body };
    if (req.body.entryFee !== undefined) updates.entryFee = Number(req.body.entryFee);
    if (req.file) updates.image = `http://localhost:5002/uploads/${req.file.filename}`;

    Object.assign(place, updates);
    await place.save();
    res.json(place);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update place', error: err.message });
  }
});

// DELETE place
router.delete('/:id', async (req, res) => {
  try {
    const place = await findPlaceByIdOrSlug(req.params.id);
    if (!place) return res.status(404).json({ message: 'Place not found' });
    await place.deleteOne();
    res.json({ message: 'Place deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete place', error: err.message });
  }
});

// POST review + rating + optional photo
router.post('/:id/rate', upload.single('photo'), async (req, res) => {
  try {
    const place = await findPlaceByIdOrSlug(req.params.id);
    if (!place) return res.status(404).json({ message: 'Place not found' });

    const rating = Number(req.body.rating || 5);
    const author = req.body.author || 'Traveler';
    const comment = req.body.comment || '';
    const photo = req.file ? `http://localhost:5002/uploads/${req.file.filename}` : '';

    place.reviews.unshift({ author, rating, comment, photo });
    const avg = place.reviews.reduce((sum, r) => sum + r.rating, 0) / place.reviews.length;
    place.rating = Number(avg.toFixed(1));

    await place.save();
    res.json({ message: 'Review added', place });
  } catch (err) {
    res.status(400).json({ message: 'Failed to submit review', error: err.message });
  }
});

module.exports = router;