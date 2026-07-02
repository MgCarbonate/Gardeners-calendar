const { User, Role } = require('../models');

const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.user) {
        return next();
    }
    req.flash('error', 'Пожалуйста, войдите в систему');
    res.redirect('/auth/login');
};

const isAdmin = async (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.flash('error', 'Пожалуйста, войдите в систему');
        return res.redirect('/auth/login');
    }

    if (req.session.user.role === 'Администратор') {
        return next();
    }

    req.flash('error', 'У вас нет прав доступа к этой странице');
    res.redirect('/calendar');
};

const isUser = (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.flash('error', 'Пожалуйста, войдите в систему');
        return res.redirect('/auth/login');
    }

    if (req.session.user.role === 'Пользователь') {
        return next();
    }

    req.flash('error', 'У вас нет прав доступа к календарю');
    res.redirect('/admin');
};

module.exports = { isAuthenticated, isAdmin, isUser };