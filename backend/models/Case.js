const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Case = sequelize.define('Case', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  caseNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  caseType: {
    type: DataTypes.ENUM('criminal', 'civil', 'family', 'corporate', 'personal_injury', 'divorce', 'other'),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('open', 'in_progress', 'closed', 'dismissed'),
    defaultValue: 'open'
  },
  filingDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  court: {
    type: DataTypes.STRING
  },
  judge: {
    type: DataTypes.STRING
  },
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high'),
    defaultValue: 'medium'
  }
}, {
  tableName: 'cases'
});

module.exports = Case;