const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: 'garden.db',
  logging: false,
  define: {
    timestamps: false,
    freezeTableName: true
  },
  attributeBehavior: 'escape'
});

module.exports = sequelize;
