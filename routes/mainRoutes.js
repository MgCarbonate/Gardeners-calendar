const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');

router.get('/', homeController.getHome);

router.get('/add-plant', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }
    res.render('addGorh', { title: 'Добавить растение' });
});

module.exports = router;