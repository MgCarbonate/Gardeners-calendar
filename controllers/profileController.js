const { Client, User, Plant, Calendar, Date: EventDate, DateStatus, CalendarDate } = require('../models');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');
const { Op } = require('sequelize');

const profileController = {
    getProfile: async (req, res) => {
        try {
            const userId = req.session.user.id;
            const { month, year } = req.query;

            const currentDate = new Date();
            const currentMonth = month ? parseInt(month) : currentDate.getMonth() + 1;
            const currentYear = year ? parseInt(year) : currentDate.getFullYear();

            const user = await User.findByPk(userId);
            const client = await Client.findOne({ where: { userId } });

            const plants = await Plant.findAll({
                where: { userId },
                limit: 3
            });

            let calendar = await Calendar.findOne({ where: { userId } });
            if (!calendar) {
                calendar = await Calendar.create({ userId });
            }

            const startDate = `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`;
            const endDate = new Date(currentYear, currentMonth, 0);
            const lastDay = endDate.getDate();
            const endDateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${lastDay}`;

            const eventsData = await EventDate.findAll({
                where: {
                    eventDate: {
                        [Op.between]: [startDate, endDateStr]
                    }
                },
                include: [
                    { model: Plant },
                    { model: DateStatus },
                    {
                        model: Calendar,
                        through: { model: CalendarDate },
                        where: { id: calendar.id },
                        required: true
                    }
                ]
            });

            const eventsByDate = {};
            eventsData.forEach(event => {
                const date = event.eventDate;
                if (!eventsByDate[date]) {
                    eventsByDate[date] = [];
                }
                eventsByDate[date].push(event);
            });

            res.render('profile', {
                title: 'Профиль',
                user,
                client,
                plants,
                events: eventsByDate,
                currentMonth,
                currentYear,
                monthNames: [
                    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
                    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
                ],
                weekDays: ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'],
                currentUser: req.session.user
            });
        } catch (error) {
            console.error('Ошибка загрузки профиля:', error);
            req.flash('error', 'Ошибка загрузки профиля');
            res.redirect('/');
        }
    },

    editProfile: async (req, res) => {
        try {
            console.log('Тело запроса:', req.body);
            console.log('Файл:', req.file);

            const userId = req.session.user.id;

            if (!req.body) {
                req.flash('error', 'Ошибка получения данных формы');
                return res.redirect('/profile');
            }

            const { name, login, description, currentPassword, newPassword, confirmPassword } = req.body;

            if (!name || !login) {
                req.flash('error', 'Имя и логин обязательны для заполнения');
                return res.redirect('/profile');
            }

            if (description && description.length > 200) {
                req.flash('error', 'Описание не может быть длиннее 200 символов');
                return res.redirect('/profile');
            }

            if (login !== req.session.user.login) {
                const existingUser = await User.findOne({
                    where: {
                        login,
                        id: { [Op.ne]: userId }
                    }
                });
                if (existingUser) {
                    req.flash('error', 'Этот логин уже занят');
                    return res.redirect('/profile');
                }
            }

            await User.update({ login }, { where: { id: userId } });

            const client = await Client.findOne({ where: { userId } });
            if (client) {
                await client.update({
                    name: name || client.name,
                    description: description || client.description
                });
            }

            if (req.file) {
                if (client.avatarPath && client.avatarPath !== '/image/vas.png') {
                    const oldPath = path.join(__dirname, '../public', client.avatarPath);
                    if (fs.existsSync(oldPath)) {
                        fs.unlinkSync(oldPath);
                    }
                }

                const avatarPath = '/uploads/avatars/' + req.file.filename;
                await client.update({ avatarPath });
            }

            if (currentPassword && newPassword && confirmPassword) {
                if (newPassword !== confirmPassword) {
                    req.flash('error', 'Новые пароли не совпадают');
                    return res.redirect('/profile');
                }

                if (newPassword.length < 6) {
                    req.flash('error', 'Пароль должен содержать минимум 6 символов');
                    return res.redirect('/profile');
                }

                const user = await User.findByPk(userId);
                const isValidPassword = await bcrypt.compare(currentPassword, user.password);

                if (!isValidPassword) {
                    req.flash('error', 'Неверный текущий пароль');
                    return res.redirect('/profile');
                }

                const hashedPassword = await bcrypt.hash(newPassword, 10);
                await user.update({ password: hashedPassword });
            }

            req.session.user.login = login;

            req.flash('success', 'Профиль успешно обновлен');
            res.redirect('/profile');
        } catch (error) {
            console.error('Ошибка обновления профиля:', error);
            req.flash('error', 'Ошибка обновления профиля: ' + error.message);
            res.redirect('/profile');
        }
    }
};

module.exports = profileController;