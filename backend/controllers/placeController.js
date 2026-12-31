const Place = require('../models/Place');

exports.getAllPlaces = async (req, res) => {
  try {
    const places = await Place.find();
    res.status(200).json(places);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPlaceById = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: 'Place Not Found' });
    res.status(200).json(place);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addPlace = async (req, res) => {
  try {
    const placeData = {
      name: req.body.name,
      state: req.body.state,
      city: req.body.city,
      description: req.body.description,
      bestTime: req.body.bestTime,
      entryFee: Number(req.body.entryFee) || 0,
      location: req.body.location
    };

    if (req.file) {
      placeData.image = `http://localhost:5002/uploads/${req.file.filename}`;
    } else {
      return res.status(400).json({ message: "Image upload failed. Please try again." });
    }

    const newPlace = new Place(placeData);
    await newPlace.save();
    res.status(201).json({ message: 'Success', newPlace });
  } catch (error) {
    console.error("MONGODB SAVE ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.updatePlace = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.entryFee) updateData.entryFee = Number(updateData.entryFee);
    
    if (req.file) {
      updateData.image = `http://localhost:5002/uploads/${req.file.filename}`;
    }

    const updated = await Place.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.status(200).json({ message: 'Updated', updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deletePlace = async (req, res) => {
  try {
    await Place.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.searchPlaces = async (req, res) => {
  try {
    const keyword = req.query.name;
    const places = await Place.find({ name: { $regex: keyword, $options: 'i' } });
    res.status(200).json(places);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPlacesByState = async (req, res) => {
  try {
    const places = await Place.find({ state: req.params.state });
    res.status(200).json(places);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.submitRating = async (req, res) => {
  try {
    const { rating } = req.body;
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: 'Place Not Found' });

    if (!place.ratings) place.ratings = [];
    place.ratings.push(Number(rating));
    
    const sum = place.ratings.reduce((a, b) => a + b, 0);
    place.rating = (sum / place.ratings.length).toFixed(1); 
    
    await place.save();
    res.status(200).json({ message: 'Rating submitted successfully', place });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};