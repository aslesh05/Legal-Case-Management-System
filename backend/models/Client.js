const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Client = sequelize.define('Client', {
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
  companyName: {
    type: DataTypes.STRING
  },
  contactPerson: {
    type: DataTypes.STRING
  },
  billingAddress: {
    type: DataTypes.TEXT
  },
  shippingAddress: {
    type: DataTypes.TEXT
  },
  taxId: {
    type: DataTypes.STRING
  },
  paymentTerms: {
    type: DataTypes.ENUM('net_15', 'net_30', 'net_60', 'due_on_receipt'),
    defaultValue: 'net_30'
  },
  creditLimit: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  balance: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  isCorporate: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  industry: {
    type: DataTypes.STRING
  },
  companySize: {
    type: DataTypes.ENUM('small', 'medium', 'large', 'enterprise'),
    defaultValue: 'small'
  }
}, {
  tableName: 'clients',
  timestamps: true
});

module.exports = Client;