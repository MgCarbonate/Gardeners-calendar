const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { isAuthenticated } = require('../middleware/authMiddleware');

module.exports = (upload) => {
    router.get('/', isAuthenticated, profileController.getProfile);
    router.post('/edit', isAuthenticated, upload.single('avatar'), profileController.editProfile);
    
    return router;
};