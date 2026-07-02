const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const DateStatus = sequelize.define('DateStatus', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'Статус_даты'
});

module.exports = DateStatus;