const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const PlantType = sequelize.define('PlantType', {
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
  tableName: 'Вид_растения'
});

module.exports = PlantType;