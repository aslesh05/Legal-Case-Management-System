const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CaseLawyerAssignment = sequelize.define('CaseLawyerAssignment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  caseId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  lawyerId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  assignmentDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  role: {
    type: DataTypes.ENUM('lead', 'associate', 'support'),
    defaultValue: 'associate'
  },
  notes: {
    type: DataTypes.TEXT
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'case_lawyer_assignments'
});

module.exports = CaseLawyerAssignment;