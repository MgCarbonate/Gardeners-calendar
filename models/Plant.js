const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Plant = sequelize.define('Plant', {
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
  watering: {
    type: DataTypes.STRING,
    allowNull: false
  },
  plantingDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  plantTypeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Вид_растения',
      key: 'id'
    }
  },
  privacyId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Тип_приватности_растения',
      key: 'id'
    }
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Пользователь',
      key: 'id'
    }
  },
  imagePath: {
    type: DataTypes.STRING
  }
}, {
  tableName: 'Растение',
  timestamps: false 
});

module.exports = Plant;