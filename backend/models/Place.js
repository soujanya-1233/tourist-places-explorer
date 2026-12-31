const mongoose = require('mongoose');

const placeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  state: { type: String, required: true },
  city: { type: String, required: true },
  image: { type: String }, // Removed required: true for safety
  description: { type: String, required: true },
  bestTime: { type: String, required: true },
  entryFee: { type: Number, required: true, min: 0 },
  rating: { type: Number, default: 0 }, 
  ratings: [{ type: Number }], 
  location: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Place', placeSchema, 'places');