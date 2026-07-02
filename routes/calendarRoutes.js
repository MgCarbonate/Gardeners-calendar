const express = require('express');
const router = express.Router();
const calendarController = require('../controllers/calendarController');
const { isAuthenticated } = require('../middleware/authMiddleware');

module.exports = (uploadPlant, uploadEvent) => {

    const isUser = (req, res, next) => {
        if (req.session.user && req.session.user.role === 'Пользователь') {
            return next();
        }
        req.flash('error', 'У вас нет доступа к календарю');
        res.redirect('/admin');
    };

    router.get('/', isUser, calendarController.getCalendar);
    router.get('/plant/:id', isUser, calendarController.getPlant);
    router.get('/add', isUser, calendarController.getAddPlant);
    router.get('/edit/:id', isUser, calendarController.getEditPlant);
    router.post('/add', isUser, uploadPlant.single('image'), calendarController.addPlant);
    router.post('/edit/:id', isUser, uploadPlant.single('image'), calendarController.editPlant);
    router.post('/delete/:id', isUser, calendarController.deletePlant);
    router.post('/event', isUser, uploadEvent.single('eventImage'), calendarController.addEvent);
    router.post('/event/:id/toggle', isUser, calendarController.toggleEvent);
    router.get('/event/:id', isUser, calendarController.getEvent);
    router.post('/event/:id/delete', isUser, calendarController.deleteEvent);

    return router;
};