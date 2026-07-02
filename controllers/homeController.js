const { Plant, PlantType, PrivacyType, User, Client } = require('../models');
const { Op } = require('sequelize');

const homeController = {
    getHome: async (req, res) => {
        try {
            const publicPrivacy = await PrivacyType.findOne({ 
                where: { name: 'Для всех' } 
            });

            if (!publicPrivacy) {
                console.error('Тип приватности "Для всех" не найден');
                return res.render('index', {
                    title: 'Главная',
                    latestPlants: [],
                    currentUser: req.session.user,
                    calculateAge: calculateAgeHelper
                });
            }

            const latestPlants = await Plant.findAll({
                where: {
                    privacyId: publicPrivacy.id
                },
                include: [
                    { 
                        model: PlantType,
                        attributes: ['id', 'name']
                    },
                    { 
                        model: User,
                        attributes: ['id', 'login'],
                        include: [{
                            model: Client,
                            attributes: ['name']
                        }]
                    }
                ],
                order: [['plantingDate', 'DESC']],
                limit: 3
            });

            const plantsWithClass = latestPlants.map(plant => {
                const plantData = plant.toJSON(); 
                
                if (plantData.PlantType && plantData.PlantType.name === 'Цветок') {
                    plantData.borderClass = 'ruri';
                } else {
                    plantData.borderClass = 'luk';
                }
                
                return plantData;
            });

            res.render('index', {
                title: 'Главная',
                latestPlants: plantsWithClass,
                currentUser: req.session.user,
                calculateAge: calculateAgeHelper
            });
        } catch (error) {
            console.error('Ошибка загрузки главной страницы:', error);
            req.flash('error', 'Ошибка загрузки главной страницы');
            res.redirect('/');
        }
    }
};

function calculateAgeHelper(plantingDate) {
    if (!plantingDate) return 'неизвестно';
    
    const plant = new Date(plantingDate);
    const now = new Date();
    
    const diffTime = Math.abs(now - plant);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 7) {
        return diffDays + ' ' + getDaysWord(diffDays);
    } else if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7);
        return weeks + ' ' + getWeeksWord(weeks);
    } else {
        const months = Math.floor(diffDays / 30);
        return months + ' ' + getMonthsWord(months);
    }
}

function getDaysWord(days) {
    if (days === 1) return 'день';
    if (days >= 2 && days <= 4) return 'дня';
    return 'дней';
}

function getWeeksWord(weeks) {
    if (weeks === 1) return 'неделя';
    if (weeks >= 2 && weeks <= 4) return 'недели';
    return 'недель';
}

function getMonthsWord(months) {
    if (months === 1) return 'месяц';
    if (months >= 2 && months <= 4) return 'месяца';
    return 'месяцев';
}

module.exports = homeController;