const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAdmin } = require('../middleware/authMiddleware');

router.get('/', isAdmin, adminController.getAdminPanel);
router.post('/user/edit/:id', isAdmin, adminController.editUser);
router.get('/user/delete/:id', isAdmin, adminController.deleteUser);
router.get('/user/:id', isAdmin, adminController.getUser);

router.get('/plant/:id', isAdmin, adminController.getPlant);
router.post('/plant/edit/:id', isAdmin, adminController.editPlant);
router.post('/plant/delete/:id', isAdmin, adminController.deletePlant);

module.exports = router;