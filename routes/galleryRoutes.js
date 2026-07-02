const express = require('express');
const router = express.Router();
const galleryController = require('../controllers/galleryController');

router.get('/', galleryController.getGallery);

router.get('/plant/:id', galleryController.getPlant);

module.exports = router;