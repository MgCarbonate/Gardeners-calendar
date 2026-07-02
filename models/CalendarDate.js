const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const CalendarDate = sequelize.define('CalendarDate', {
  dateId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'Дата',
      key: 'id'
    }
  },
  calendarId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'Календарь',
      key: 'id'
    }
  }
}, {
  tableName: 'Дата_в_календаре',
  timestamps: false
});

module.exports = CalendarDate;