const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Date = sequelize.define('Date', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  plantId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Растение',
      key: 'id'
    }
  },
  statusId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Статус_даты',
      key: 'id'
    }
  },
  eventDate: {  
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  imagePath: {
    type: DataTypes.STRING
  }
}, {
  tableName: 'Дата'
});

module.exports = Date;