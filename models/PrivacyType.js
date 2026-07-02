const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const PrivacyType = sequelize.define('PrivacyType', {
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
  tableName: 'Тип_приватности_растения'
});

module.exports = PrivacyType;