const sequelize = require('../database');
const bcrypt = require('bcryptjs');

async function initDatabase() {
  try {
    await sequelize.sync({ force: false });
    console.log('База данных синхронизирована');

    const {
      Role,
      User,
      Client,
      PlantType,
      PrivacyType,
      DateStatus,
      Calendar,
      Plant,
      Date: EventDate,
      CalendarDate
    } = require('../models');

    const roleCount = await Role.count();
    if (roleCount === 0) {
      await Role.bulkCreate([
        { name: 'Администратор' },
        { name: 'Пользователь' }
      ]);
      console.log('Роли созданы');
    } else {
      console.log('Роли уже существуют');
    }

    const plantTypeCount = await PlantType.count();
    if (plantTypeCount === 0) {
      await PlantType.bulkCreate([
        { name: 'Цветок' },
        { name: 'Лук' },
        { name: 'Кактус' },
        { name: 'Трава' },
        { name: 'Овощ' },
        { name: 'Куст' },
        { name: 'Дерево' }
      ]);
      console.log('Типы растений созданы');
    } else {
      console.log('Типы растений уже существуют');
    }

    const privacyTypeCount = await PrivacyType.count();
    if (privacyTypeCount === 0) {
      await PrivacyType.bulkCreate([
        { name: 'Для всех' },
        { name: 'Для меня' }
      ]);
      console.log('Типы приватности созданы');
    } else {
      console.log('Типы приватности уже существуют');
    }

    const dateStatusCount = await DateStatus.count();
    if (dateStatusCount === 0) {
      await DateStatus.bulkCreate([
        { name: 'Выполнен' },
        { name: 'Не выполнен' }
      ]);
      console.log('Статусы дат созданы');
    } else {
      console.log('Статусы дат уже существуют');
    }

    const adminRole = await Role.findOne({ where: { name: 'Администратор' } });
    const userRole = await Role.findOne({ where: { name: 'Пользователь' } });

    const adminExists = await User.findOne({ where: { login: 'admin' } });
    if (!adminExists) {
      const hashedPasswordAdmin = await bcrypt.hash('admin123', 10);
      const admin = await User.create({
        login: 'admin',
        password: hashedPasswordAdmin,
        roleId: adminRole.id
      });

      await Client.create({
        userId: admin.id,
        name: 'Василий Админ',
        description: 'Главный админ горшка, ваш помощник и строгий надзиратель',
        avatarPath: '/image/vas.png'
      });

      await Calendar.create({
        userId: admin.id
      });

      console.log('Тестовый администратор создан');
    } else {
      console.log('Администратор уже существует');
    }

    const userExists = await User.findOne({ where: { login: 'vasilA' } });
    if (!userExists) {
      const hashedPasswordUser = await bcrypt.hash('user123', 10);
      const user = await User.create({
        login: 'vasilA',
        password: hashedPasswordUser,
        roleId: userRole.id
      });

      await Client.create({
        userId: user.id,
        name: 'Василий Артём',
        description: 'Я просто люблю речную рыбалку и выращивать домашнюю мяту',
        avatarPath: '/image/vas.png'
      });

      await Calendar.create({
        userId: user.id
      });

      console.log('Тестовый пользователь создан');
    } else {
      console.log('Пользователь уже существует');
    }

    console.log('База данных успешно инициализирована!');
  } catch (error) {
    console.error('Ошибка при инициализации базы данных:', error);
    throw error;
  }
}

module.exports = initDatabase;