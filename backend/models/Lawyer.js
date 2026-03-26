const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Lawyer = sequelize.define('Lawyer', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  barNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  barState: {
    type: DataTypes.STRING,
    allowNull: false
  },
  barAdmissionDate: {
    type: DataTypes.DATE
  },
  specialization: {
    type: DataTypes.STRING
  },
  yearsOfExperience: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  hourlyRate: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  isPartner: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  officeLocation: {
    type: DataTypes.STRING
  },
  bio: {
    type: DataTypes.TEXT
  },
  education: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  certifications: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  languages: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  currentWorkload: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Number of active cases'
  },
  maxWorkload: {
    type: DataTypes.INTEGER,
    defaultValue: 10,
    comment: 'Maximum number of cases they can handle'
  },
  isAvailable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  nextAvailableDate: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'lawyers',
  timestamps: true
});

module.exports = Lawyer;