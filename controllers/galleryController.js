const { Plant, PlantType, PrivacyType, User, Client } = require('../models');
const { Op } = require('sequelize');

const galleryController = {
    getGallery: async (req, res) => {
        try {
            const { search, sort, type, owner } = req.query;

            const publicPrivacy = await PrivacyType.findOne({
                where: { name: 'Для всех' }
            });

            let whereClause = {
                privacyId: publicPrivacy.id
            };

            if (search && search.trim() !== '') {
                const searchTerm = `%${search.trim()}%`;

                const searchConditions = [];
                searchConditions.push(
                    { name: { [Op.like]: searchTerm } }
                );

                searchConditions.push(
                    { '$PlantType.name$': { [Op.like]: searchTerm } }
                );

                searchConditions.push(
                    { '$User.Client.name$': { [Op.like]: searchTerm } }
                );

                searchConditions.push(
                    { '$User.login$': { [Op.like]: searchTerm } }
                );
                searchConditions.push(
                    { description: { [Op.like]: searchTerm } }
                );
                searchConditions.push(
                    { watering: { [Op.like]: searchTerm } }
                );
                whereClause = {
                    ...whereClause,
                    [Op.or]: searchConditions
                };
            }

            // ФИЛЬТРАЦИЯ ПО ТИПУ РАСТЕНИЯ
            if (type && type !== 'all') {
                whereClause['$PlantType.name$'] = type;
            }

            // ФИЛЬТРАЦИЯ ПО ВЛАДЕЛЬЦУ
            if (owner && owner !== 'all') {
                whereClause['$User.login$'] = owner;
            }

            // Получаем все растения с расширенными условиями
            const plants = await Plant.findAll({
                where: whereClause,
                include: [
                    { model: PlantType },
                    { model: User, include: [{ model: Client }] }
                ],
                order: [['plantingDate', 'DESC']]
            });

            // Получаем уникальные типы растений для фильтра
            const plantTypes = await PlantType.findAll({
                attributes: ['name'],
                group: ['name']
            });

            // Получаем уникальных владельцев для фильтра
            const owners = await User.findAll({
                where: {
                    id: {
                        [Op.in]: plants.map(p => p.userId)
                    }
                },
                include: [{ model: Client }],
                attributes: ['id', 'login']
            });

            // Группируем растения для отображения (по 3 в ряд)
            const plantRows = [];
            for (let i = 0; i < plants.length; i += 3) {
                plantRows.push(plants.slice(i, i + 3));
            }

            res.render('gallery', {
                title: 'Галерея',
                plants,
                plantRows,
                searchQuery: search || '',
                selectedType: type || 'all',
                selectedOwner: owner || 'all',
                sortBy: sort || 'date',
                plantTypes: plantTypes.map(t => t.name),
                owners: owners.map(o => ({
                    login: o.login,
                    name: o.Client ? o.Client.name : o.login
                })),
                currentUser: req.session.user
            });
        } catch (error) {
            console.error('Ошибка загрузки галереи:', error);
            req.flash('error', 'Ошибка загрузки галереи');
            res.redirect('/');
        }
    },

    getPlant: async (req, res) => {
        try {
            const plantId = req.params.id;

            const plant = await Plant.findOne({
                where: { id: plantId },
                include: [
                    { model: PlantType },
                    { model: PrivacyType },
                    {
                        model: User,
                        include: [{ model: Client }]
                    }
                ]
            });

            if (!plant) {
                return res.status(404).json({ success: false, error: 'Растение не найдено' });
            }

            const publicPrivacy = await PrivacyType.findOne({
                where: { name: 'Для всех' }
            });

            if (plant.privacyId !== publicPrivacy.id) {
                return res.status(403).json({ success: false, error: 'Растение недоступно для просмотра' });
            }

            res.json({
                success: true,
                plant: {
                    id: plant.id,
                    name: plant.name,
                    description: plant.description || 'Описание отсутствует',
                    watering: plant.watering,
                    plantingDate: plant.plantingDate,
                    imagePath: plant.imagePath,
                    plantType: plant.PlantType.name,
                    ownerName: plant.User && plant.User.Client ? plant.User.Client.name : plant.User.login,
                    ownerLogin: plant.User ? plant.User.login : 'Неизвестно'
                }
            });
        } catch (error) {
            console.error('Ошибка получения растения:', error);
            res.status(500).json({ success: false, error: 'Ошибка сервера' });
        }
    }
};

module.exports = galleryController;