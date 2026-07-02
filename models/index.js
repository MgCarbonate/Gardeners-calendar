const Role = require('./Role');
const User = require('./User');
const Client = require('./Client');
const PlantType = require('./PlantType');
const PrivacyType = require('./PrivacyType');
const Plant = require('./Plant');
const Calendar = require('./Calendar');
const DateStatus = require('./DateStatus');
const Date = require('./Date');
const CalendarDate = require('./CalendarDate');

// Пользователь и Роль
User.belongsTo(Role, { foreignKey: 'roleId' });
Role.hasMany(User, { foreignKey: 'roleId' });

// Пользователь и Клиент
User.hasOne(Client, { foreignKey: 'userId' });
Client.belongsTo(User, { foreignKey: 'userId' });

// Пользователь и Календарь
User.hasOne(Calendar, { foreignKey: 'userId' });
Calendar.belongsTo(User, { foreignKey: 'userId' });

// Растение и Вид растения
Plant.belongsTo(PlantType, { foreignKey: 'plantTypeId' });
PlantType.hasMany(Plant, { foreignKey: 'plantTypeId' });

// Растение и Тип приватности
Plant.belongsTo(PrivacyType, { foreignKey: 'privacyId' });
PrivacyType.hasMany(Plant, { foreignKey: 'privacyId' });

// Дата и Растение
Date.belongsTo(Plant, { foreignKey: 'plantId' });
Plant.hasMany(Date, { foreignKey: 'plantId' });

// Дата и Статус даты
Date.belongsTo(DateStatus, { foreignKey: 'statusId' });
DateStatus.hasMany(Date, { foreignKey: 'statusId' });

Plant.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Plant, { foreignKey: 'userId' });

Date.belongsToMany(Calendar, { 
  through: CalendarDate, 
  foreignKey: 'dateId',
  otherKey: 'calendarId'
});
Calendar.belongsToMany(Date, { 
  through: CalendarDate, 
  foreignKey: 'calendarId',
  otherKey: 'dateId'
});

module.exports = {
  sequelize: require('../database'),
  Role,
  User,
  Client,
  PlantType,
  PrivacyType,
  Plant,
  Calendar,
  DateStatus,
  Date,
  CalendarDate
};
