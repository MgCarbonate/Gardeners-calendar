const { User, Client, Role, Plant, PlantType, PrivacyType, Date: EventDate, CalendarDate } = require('../models');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');

const adminController = {
    getAdminPanel: async (req, res) => {
        try {
            const { userId } = req.query;

            const users = await User.findAll({
                include: [
                    { model: Role, attributes: ['name'] },
                    { model: Client, attributes: ['name', 'description', 'avatarPath'] }
                ]
            });

            const admin = await Client.findOne({
                where: { userId: req.session.user.id }
            });

            let plants = [];
            let selectedUser = null;

            if (userId) {
                selectedUser = await User.findOne({
                    where: { id: userId },
                    include: [{ model: Client }]
                });

                plants = await Plant.findAll({
                    where: { userId },
                    include: [
                        { model: PlantType },
                        { model: PrivacyType },
                        { model: User, include: [{ model: Client }] }
                    ],
                    order: [['plantingDate', 'DESC']]
                });
            }

            const plantTypes = await PlantType.findAll();
            const privacyTypes = await PrivacyType.findAll();

            res.render('admin', {
                title: 'Панель администратора',
                admin,
                users,
                plants,
                selectedUser,
                plantTypes,
                privacyTypes,
                currentUser: req.session.user
            });
        } catch (error) {
            console.error('Ошибка загрузки админ панели:', error);
            req.flash('error', 'Ошибка загрузки панели администратора');
            res.redirect('/');
        }
    },

    getUser: async (req, res) => {
        try {
            const userId = req.params.id;

            const user = await User.findOne({
                where: { id: userId },
                include: [
                    { model: Role, attributes: ['name'] },
                    { model: Client, attributes: ['name', 'description', 'avatarPath'] }
                ]
            });

            if (!user) {
                return res.status(404).json({ success: false, error: 'Пользователь не найден' });
            }

            res.json({
                success: true,
                user: {
                    id: user.id,
                    login: user.login,
                    Role: { name: user.Role.name },
                    Client: user.Client ? {
                        name: user.Client.name,
                        description: user.Client.description,
                        avatarPath: user.Client.avatarPath
                    } : null
                }
            });
        } catch (error) {
            console.error('Ошибка получения пользователя:', error);
            res.status(500).json({ success: false, error: 'Ошибка сервера' });
        }
    },

    editUser: async (req, res) => {
        try {
            const userId = req.params.id;
            const { name, login, description, newPassword, role } = req.body;

            const existingUser = await User.findOne({
                where: {
                    login,
                    id: { [Op.ne]: userId }
                }
            });

            if (existingUser) {
                req.flash('error', 'Этот логин уже занят');
                return res.redirect('/admin');
            }

            const user = await User.findByPk(userId);
            await user.update({ login });

            if (newPassword && newPassword.length >= 6) {
                const hashedPassword = await bcrypt.hash(newPassword, 10);
                await user.update({ password: hashedPassword });
            }

            const roleRecord = await Role.findOne({ where: { name: role } });
            if (roleRecord) {
                await user.update({ roleId: roleRecord.id });
            }

            const client = await Client.findOne({ where: { userId } });
            if (client) {
                await client.update({ name, description });
            }

            req.flash('success', 'Пользователь успешно обновлен');
            res.redirect('/admin');
        } catch (error) {
            console.error('Ошибка редактирования пользователя:', error);
            req.flash('error', 'Ошибка редактирования пользователя');
            res.redirect('/admin');
        }
    },

    deleteUser: async (req, res) => {
        try {
            const userId = req.params.id;

            if (userId == req.session.user.id) {
                req.flash('error', 'Вы не можете удалить самого себя');
                return res.redirect('/admin');
            }

            const plants = await Plant.findAll({ where: { userId } });

            for (const plant of plants) {
                const events = await EventDate.findAll({ where: { plantId: plant.id } });
                for (const event of events) {
                    await CalendarDate.destroy({ where: { dateId: event.id } });
                }
                await EventDate.destroy({ where: { plantId: plant.id } });
            }

            await Plant.destroy({ where: { userId } });

            await Client.destroy({ where: { userId } });
            await User.destroy({ where: { id: userId } });

            req.flash('success', 'Пользователь успешно удален');
            res.redirect('/admin');
        } catch (error) {
            console.error('Ошибка удаления пользователя:', error);
            req.flash('error', 'Ошибка удаления пользователя');
            res.redirect('/admin');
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
                    { model: User, include: [{ model: Client }] }
                ]
            });

            if (!plant) {
                return res.status(404).json({ success: false, error: 'Растение не найдено' });
            }

            res.json({
                success: true,
                plant: {
                    id: plant.id,
                    name: plant.name,
                    description: plant.description,
                    watering: plant.watering,
                    plantingDate: plant.plantingDate,
                    imagePath: plant.imagePath,
                    plantTypeId: plant.plantTypeId,
                    privacyId: plant.privacyId,
                    userId: plant.userId,
                    userName: plant.User.Client ? plant.User.Client.name : plant.User.login
                }
            });
        } catch (error) {
            console.error('Ошибка получения растения:', error);
            res.status(500).json({ success: false, error: 'Ошибка сервера' });
        }
    },

    editPlant: async (req, res) => {
        try {
            const plantId = req.params.id;
            const { name, description } = req.body;

            const plant = await Plant.findByPk(plantId);
            if (!plant) {
                req.flash('error', 'Растение не найдено');
                return res.redirect('/admin');
            }

            await plant.update({
                name,
                description
            });

            req.flash('success', 'Растение успешно обновлено');
            res.redirect(`/admin?userId=${plant.userId}`);
        } catch (error) {
            console.error('Ошибка редактирования растения:', error);
            req.flash('error', 'Ошибка редактирования растения');
            res.redirect('/admin');
        }
    },

    deletePlant: async (req, res) => {
        try {
            const plantId = req.params.id;

            const plant = await Plant.findByPk(plantId);
            if (!plant) {
                req.flash('error', 'Растение не найдено');
                return res.redirect('/admin');
            }

            const userId = plant.userId;

            const events = await EventDate.findAll({
                where: { plantId }
            });

            for (const event of events) {
                await CalendarDate.destroy({
                    where: { dateId: event.id }
                });
            }

            await EventDate.destroy({
                where: { plantId }
            });

            await plant.destroy();

            req.flash('success', 'Растение успешно удалено');
            res.redirect(`/admin?userId=${userId}`);
        } catch (error) {
            console.error('Ошибка удаления растения:', error);
            req.flash('error', 'Ошибка удаления растения');
            res.redirect('/admin');
        }
    }
};

module.exports = adminController;