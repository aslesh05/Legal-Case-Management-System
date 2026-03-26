const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Admin = sequelize.define('Admin', {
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
  permissions: {
    type: DataTypes.JSON,
    defaultValue: {
      manageUsers: true,
      manageCases: true,
      viewReports: true,
      manageSettings: true
    }
  },
  isSuperAdmin: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  lastAccess: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'admins',
  timestamps: true
});

module.exports = Admin;