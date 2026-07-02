const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Calendar = sequelize.define('Calendar', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Пользователь',
      key: 'id'
    }
  }
}, {
  tableName: 'Календарь'
});

module.exports = Calendar;