const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');

// Automatically create the uploads folder if missing
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure Multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir); 
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '-'));
  }
});
const upload = multer({ storage: storage });

const { 
  getAllPlaces, 
  getPlaceById, 
  addPlace, 
  updatePlace, 
  deletePlace, 
  searchPlaces, 
  getPlacesByState, 
  submitRating 
} = require('../controllers/placeController');

// Search and filter routes
router.get('/search', searchPlaces);
router.get('/state/:state', getPlacesByState);

// Rating route
router.post('/:id/rate', submitRating); 

// Main CRUD routes with Multer middleware injected
router.route('/')
  .get(getAllPlaces)
  .post(upload.single('image'), addPlace);

router.route('/:id')
  .get(getPlaceById)
  .put(upload.single('image'), updatePlace)
  .delete(deletePlace);

module.exports = router;