const { Plant, PlantType, PrivacyType, Date: EventDate, DateStatus, Calendar, CalendarDate, Client, User } = require('../models');
const { Op } = require('sequelize');

async function updateWateringEvents(plant, userId) {
    try {
        const calendar = await Calendar.findOne({ where: { userId } });
        if (!calendar) {
            console.error('Календарь не найден для пользователя', userId);
            return;
        }

        const notCompletedStatus = await DateStatus.findOne({ where: { name: 'Не выполнен' } });
        if (!notCompletedStatus) {
            console.error('Статус "Не выполнен" не найден');
            return;
        }

        console.log(`Обновление событий полива для растения: ${plant.name}, пользователь: ${userId}`);
        console.log(`Дата посадки: ${plant.plantingDate}`);

        const oldWateringEvents = await EventDate.findAll({
            where: {
                plantId: plant.id,
                name: { [Op.like]: '%Полив:%' },
                eventDate: { [Op.gte]: new Date().toISOString().split('T')[0] }
            },
            include: [{
                model: Calendar,
                through: { model: CalendarDate },
                where: { id: calendar.id }
            }]
        });

        console.log(`Найдено старых событий полива: ${oldWateringEvents.length}`);

        for (const event of oldWateringEvents) {
            await CalendarDate.destroy({ where: { dateId: event.id, calendarId: calendar.id } });
            await event.destroy();
        }

        let interval;
        switch (plant.watering) {
            case 'Ежедневно': interval = 1; break;
            case 'Через день': interval = 2; break;
            case 'Через 2 дня': interval = 3; break;
            case 'Через 3 дня': interval = 4; break;
            case 'Еженедельно': interval = 7; break;
            case 'Через 2 недели': interval = 14; break;
            case 'Ежемесячно': interval = 30; break;
            default: interval = 7;
        }

        console.log(`Интервал полива: ${interval} дней`);

        const plantingDate = new Date(plant.plantingDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0); 
        
        
        const maxEvents = 30; 
        
        let createdCount = 0;
        
        for (let i = 1; i <= maxEvents; i++) {
            const eventDate = new Date(plantingDate);
            eventDate.setDate(plantingDate.getDate() + (i * interval));
            eventDate.setHours(0, 0, 0, 0);
            
            const eventDateStr = eventDate.toISOString().split('T')[0];
            
            if (eventDate < today) {
                console.log(`Пропускаем прошедшее событие: ${eventDateStr}`);
                continue;
            }
            
            const event = await EventDate.create({
                name: `💧 Полив: ${plant.name}`,
                description: `Регулярный полив (${plant.watering})`,
                plantId: plant.id,
                statusId: notCompletedStatus.id,
                eventDate: eventDateStr,
                imagePath: plant.imagePath
            });

            await CalendarDate.create({
                dateId: event.id,
                calendarId: calendar.id
            });

            createdCount++;
            console.log(`Создано событие полива: ${eventDateStr}`);
        }

        console.log(`Создано новых событий полива: ${createdCount} для растения: ${plant.name}`);
    } catch (error) {
        console.error('Ошибка при обновлении событий полива:', error);
    }
}

const calendarController = {
    getCalendar: async (req, res) => {
        try {
            const userId = req.session.user.id;
            const { month, year } = req.query;

            const currentDate = new Date();
            const currentMonth = month ? parseInt(month) : currentDate.getMonth() + 1;
            const currentYear = year ? parseInt(year) : currentDate.getFullYear();

            // Получаем календарь пользователя
            let calendar = await Calendar.findOne({ where: { userId } });
            if (!calendar) {
                calendar = await Calendar.create({ userId });
            }

            // Получаем данные пользователя
            const user = await User.findByPk(userId);
            const client = await Client.findOne({ where: { userId } });

            // Получаем все растения пользователя
            const plants = await Plant.findAll({
                where: { userId },
                include: [
                    { model: PlantType },
                    { model: PrivacyType }
                ],
                order: [['plantingDate', 'DESC']]
            });

            // Получаем события на текущий месяц
            const startDate = `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`;
            const endDate = new Date(currentYear, currentMonth, 0);
            const lastDay = endDate.getDate();
            const endDateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${lastDay}`;

            const events = await EventDate.findAll({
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
                ],
                order: [['eventDate', 'ASC']]
            });

            // Группируем события по датам
            const eventsByDate = {};
            events.forEach(event => {
                const date = event.eventDate;
                if (!eventsByDate[date]) {
                    eventsByDate[date] = [];
                }
                eventsByDate[date].push(event);
            });

            // Получаем справочники
            const plantTypes = await PlantType.findAll();
            const privacyTypes = await PrivacyType.findAll();
            const statuses = await DateStatus.findAll();

            res.render('profile', {
                title: 'Профиль',
                user,
                client,
                plants,
                events: eventsByDate,
                statuses,
                currentMonth,
                currentYear,
                monthNames: [
                    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
                    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
                ],
                weekDays: ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'],
                plantTypes,
                privacyTypes,
                currentUser: req.session.user
            });
        } catch (error) {
            console.error('Ошибка загрузки календаря:', error);
            req.flash('error', 'Ошибка загрузки календаря');
            res.redirect('/profile');
        }
    },

    getAddPlant: async (req, res) => {
        try {
            const plantTypes = await PlantType.findAll();
            const privacyTypes = await PrivacyType.findAll();

            res.render('addGorh', {
                title: 'Добавить растение',
                plantTypes,
                privacyTypes,
                currentUser: req.session.user
            });
        } catch (error) {
            console.error('Ошибка загрузки страницы добавления:', error);
            req.flash('error', 'Ошибка загрузки страницы');
            res.redirect('/calendar');
        }
    },

    getEditPlant: async (req, res) => {
        try {
            const plantId = req.params.id;
            const userId = req.session.user.id;

            const plant = await Plant.findOne({
                where: { id: plantId, userId },
                include: [
                    { model: PlantType },
                    { model: PrivacyType }
                ]
            });

            if (!plant) {
                req.flash('error', 'Растение не найдено');
                return res.redirect('/calendar');
            }

            const plantTypes = await PlantType.findAll();
            const privacyTypes = await PrivacyType.findAll();

            res.render('editGorh', {
                title: 'Редактировать растение',
                plant,
                plantTypes,
                privacyTypes,
                currentUser: req.session.user
            });
        } catch (error) {
            console.error('Ошибка загрузки страницы редактирования:', error);
            req.flash('error', 'Ошибка загрузки страницы');
            res.redirect('/calendar');
        }
    },

    getPlant: async (req, res) => {
        try {
            const plantId = req.params.id;
            const userId = req.session.user.id;

            const plant = await Plant.findOne({
                where: { id: plantId, userId },
                include: [
                    { model: PlantType },
                    { model: PrivacyType }
                ]
            });

            if (!plant) {
                return res.status(404).json({ success: false, error: 'Растение не найдено' });
            }

            const events = await EventDate.findAll({
                where: { plantId },
                include: [{ model: DateStatus }],
                order: [['eventDate', 'DESC']]
            });

            res.json({
                success: true,
                plant: {
                    id: plant.id,
                    name: plant.name,
                    description: plant.description,
                    watering: plant.watering,
                    plantingDate: plant.plantingDate,
                    imagePath: plant.imagePath,
                    plantType: plant.PlantType.name,
                    privacy: plant.PrivacyType.name
                },
                events
            });
        } catch (error) {
            console.error('Ошибка получения растения:', error);
            res.status(500).json({ success: false, error: 'Ошибка сервера' });
        }
    },


    addPlant: async (req, res) => {
        try {
            const userId = req.session.user.id;
            const { name, description, watering, plantingDate, plantType, privacy } = req.body;

            let imagePath = '/image/luk.png';
            if (req.file) {
                imagePath = '/uploads/plants/' + req.file.filename;
            }

            const plant = await Plant.create({
                name,
                description,
                watering,
                plantingDate,
                plantTypeId: plantType,
                privacyId: privacy,
                userId,
                imagePath
            });

            const calendar = await Calendar.findOne({ where: { userId } });

            const completedStatus = await DateStatus.findOne({ where: { name: 'Выполнен' } });

            const plantingEvent = await EventDate.create({
                name: `🌱 Посадка: ${name}`,
                description: description || `Посадка растения ${name}`,
                plantId: plant.id,
                statusId: completedStatus.id,
                eventDate: plantingDate,
                imagePath
            });

            await CalendarDate.create({
                dateId: plantingEvent.id,
                calendarId: calendar.id
            });

            await updateWateringEvents(plant, userId);

            req.flash('success', 'Растение успешно добавлено!');
            res.redirect('/calendar');
        } catch (error) {
            console.error('Ошибка добавления растения:', error);
            req.flash('error', 'Ошибка добавления растения');
            res.redirect('/calendar/add');
        }
    },

    editPlant: async (req, res) => {
        try {
            const plantId = req.params.id;
            const userId = req.session.user.id;
            const { name, description, watering, plantingDate, plantType, privacy } = req.body;

            const plant = await Plant.findOne({ where: { id: plantId, userId } });
            if (!plant) {
                req.flash('error', 'Растение не найдено');
                return res.redirect('/calendar');
            }

            const wateringChanged = plant.watering !== watering;
            const dateChanged = plant.plantingDate !== plantingDate;

            if (req.file) {
                const imagePath = '/uploads/plants/' + req.file.filename;
                await plant.update({ imagePath });
            }

            await plant.update({
                name,
                description,
                watering,
                plantingDate,
                plantTypeId: plantType,
                privacyId: privacy
            });

            if (wateringChanged || dateChanged) {
                await updateWateringEvents(plant, userId);
            }

            req.flash('success', 'Растение успешно обновлено');
            res.redirect('/calendar');
        } catch (error) {
            console.error('Ошибка редактирования растения:', error);
            req.flash('error', 'Ошибка редактирования растения');
            res.redirect('/calendar');
        }
    },

    deletePlant: async (req, res) => {
        try {
            const plantId = req.params.id;
            const userId = req.session.user.id;

            const plant = await Plant.findOne({ where: { id: plantId, userId } });
            if (!plant) {
                req.flash('error', 'Растение не найдено');
                return res.redirect('/calendar');
            }

            const calendar = await Calendar.findOne({ where: { userId } });

            const events = await EventDate.findAll({
                where: { plantId }
            });

            for (const event of events) {
                await CalendarDate.destroy({
                    where: {
                        dateId: event.id,
                        calendarId: calendar.id
                    }
                });
            }

            await EventDate.destroy({ where: { plantId } });

            await Plant.destroy({ where: { id: plantId, userId } });

            req.flash('success', `Растение "${plant.name}" успешно удалено`);
            res.redirect('/calendar');
        } catch (error) {
            console.error('Ошибка удаления растения:', error);
            req.flash('error', 'Ошибка удаления растения');
            res.redirect('/calendar');
        }
    },

    addEvent: async (req, res) => {
        try {
            const userId = req.session.user.id;
            const { plantId, eventDate, eventType, description } = req.body;

            let imagePath = null;
            if (req.file) { 
                imagePath = '/uploads/events/' + req.file.filename;
            }

            const calendar = await Calendar.findOne({ where: { userId } });
            const plant = await Plant.findByPk(plantId);

            const notCompletedStatus = await DateStatus.findOne({ where: { name: 'Не выполнен' } });

            let emoji = '📅';
            switch (eventType) {
                case 'Полив': emoji = '💧'; break;
                case 'Удобрение': emoji = '🌿'; break;
                case 'Обрезка': emoji = '✂️'; break;
                case 'Пересадка': emoji = '🪴'; break;
                case 'Сбор урожая': emoji = '🍅'; break;
            }

            const event = await EventDate.create({
                name: `${emoji} ${eventType}: ${plant.name}`,
                description: description || `${eventType} растения ${plant.name}`,
                plantId,
                statusId: notCompletedStatus.id,
                eventDate,
                imagePath: imagePath || plant.imagePath
            });

            await CalendarDate.create({
                dateId: event.id,
                calendarId: calendar.id
            });

            req.flash('success', 'Событие добавлено в календарь');
            res.redirect('/calendar');
        } catch (error) {
            console.error('Ошибка добавления события:', error);
            req.flash('error', 'Ошибка добавления события');
            res.redirect('/calendar');
        }
    },

    toggleEvent: async (req, res) => {
        try {
            const eventId = req.params.id;
            const userId = req.session.user.id;

            const calendar = await Calendar.findOne({ where: { userId } });

            const event = await EventDate.findOne({
                where: { id: eventId },
                include: [{
                    model: Calendar,
                    through: { model: CalendarDate },
                    where: { id: calendar.id },
                    required: true
                }]
            });

            if (event) {
                const completedStatus = await DateStatus.findOne({ where: { name: 'Выполнен' } });
                const notCompletedStatus = await DateStatus.findOne({ where: { name: 'Не выполнен' } });

                const newStatusId = event.statusId === completedStatus.id ? notCompletedStatus.id : completedStatus.id;
                await event.update({ statusId: newStatusId });

                res.json({ success: true, completed: newStatusId === completedStatus.id });
            } else {
                res.status(404).json({ success: false, error: 'Событие не найдено' });
            }
        } catch (error) {
            console.error('Ошибка обновления события:', error);
            res.status(500).json({ success: false, error: 'Ошибка сервера' });
        }
    },

    getEvent: async (req, res) => {
        try {
            const eventId = req.params.id;
            const userId = req.session.user.id;

            const calendar = await Calendar.findOne({ where: { userId } });

            const event = await EventDate.findOne({
                where: { id: eventId },
                include: [
                    {
                        model: Plant,
                        include: [
                            { model: PlantType },
                            { model: User, include: [{ model: Client }] }
                        ]
                    },
                    { model: DateStatus },
                    {
                        model: Calendar,
                        through: { model: CalendarDate },
                        where: { id: calendar.id },
                        required: true
                    }
                ]
            });

            if (!event) {
                return res.status(404).json({ success: false, error: 'Событие не найдено' });
            }

            res.json({
                success: true,
                event: {
                    id: event.id,
                    name: event.name,
                    description: event.description || 'Описание отсутствует',
                    eventDate: event.eventDate,
                    imagePath: event.imagePath,
                    status: event.DateStatus.name,
                    plant: {
                        id: event.Plant.id,
                        name: event.Plant.name,
                        type: event.Plant.PlantType ? event.Plant.PlantType.name : 'Неизвестно',
                        owner: event.Plant.User && event.Plant.User.Client ?
                            event.Plant.User.Client.name : event.Plant.User.login
                    }
                }
            });
        } catch (error) {
            console.error('Ошибка получения события:', error);
            res.status(500).json({ success: false, error: 'Ошибка сервера' });
        }
    },

    getEditPlant: async (req, res) => {
        try {
            const plantId = req.params.id;
            const userId = req.session.user.id;

            const plant = await Plant.findOne({
                where: { id: plantId, userId },
                include: [
                    { model: PlantType },
                    { model: PrivacyType }
                ]
            });

            if (!plant) {
                req.flash('error', 'Растение не найдено');
                return res.redirect('/calendar');
            }

            const plantTypes = await PlantType.findAll();
            const privacyTypes = await PrivacyType.findAll();

            res.render('editGorh', {
                title: 'Редактировать растение',
                plant,
                plantTypes,
                privacyTypes,
                currentUser: req.session.user
            });
        } catch (error) {
            console.error('Ошибка загрузки страницы редактирования:', error);
            req.flash('error', 'Ошибка загрузки страницы');
            res.redirect('/calendar');
        }
    },

    deleteEvent: async (req, res) => {
        try {
            const eventId = req.params.id;
            const userId = req.session.user.id;

            const calendar = await Calendar.findOne({ where: { userId } });

            await CalendarDate.destroy({ where: { dateId: eventId, calendarId: calendar.id } });
            await EventDate.destroy({ where: { id: eventId } });

            req.flash('success', 'Событие удалено');
            res.redirect('/calendar');
        } catch (error) {
            console.error('Ошибка удаления события:', error);
            req.flash('error', 'Ошибка удаления события');
            res.redirect('/calendar');
        }
    }
};

module.exports = calendarController;