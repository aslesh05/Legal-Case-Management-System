const { sequelize } = require('../config/database');

// Import all models
const User = require('./user');
const Case = require('./Case');
const CaseLawyerAssignment = require('./CaseLawyerAssignment');
const CaseStatusHistory = require('./CaseStatusHistory');
const Communication = require('./Communication');
const Document = require('./Document');
const Hearing = require('./Hearing');
const Task = require('./Task');
const Invoice = require('./Invoice');
const Payment = require('./Payment');
const TimeEntry = require('./TimeEntry');

// Define all associations
const defineAssociations = () => {
  // User associations
  User.hasMany(Case, { foreignKey: 'clientId', as: 'cases' });
  Case.belongsTo(User, { foreignKey: 'clientId', as: 'client' });
  
  // Case-Lawyer assignments (Many-to-Many)
  User.belongsToMany(Case, { 
    through: CaseLawyerAssignment, 
    foreignKey: 'lawyerId', 
    as: 'assignedCases' 
  });
  Case.belongsToMany(User, { 
    through: CaseLawyerAssignment, 
    foreignKey: 'caseId', 
    as: 'lawyers' 
  });
  
  // Case status history
  Case.hasMany(CaseStatusHistory, { foreignKey: 'caseId', as: 'statusHistory' });
  CaseStatusHistory.belongsTo(Case, { foreignKey: 'caseId', as: 'case' });
  CaseStatusHistory.belongsTo(User, { foreignKey: 'changedBy', as: 'changedByUser' });
  
  // Documents
  Case.hasMany(Document, { foreignKey: 'caseId', as: 'documents' });
  Document.belongsTo(Case, { foreignKey: 'caseId', as: 'case' });
  Document.belongsTo(User, { foreignKey: 'uploadedBy', as: 'uploadedByUser' });
  
  // Hearings
  Case.hasMany(Hearing, { foreignKey: 'caseId', as: 'hearings' });
  Hearing.belongsTo(Case, { foreignKey: 'caseId', as: 'case' });
  
  // Tasks
  Case.hasMany(Task, { foreignKey: 'caseId', as: 'tasks' });
  Task.belongsTo(Case, { foreignKey: 'caseId', as: 'case' });
  Task.belongsTo(User, { foreignKey: 'assignedTo', as: 'assignedUser' });
  
  // Invoices
  Case.hasMany(Invoice, { foreignKey: 'caseId', as: 'invoices' });
  Invoice.belongsTo(Case, { foreignKey: 'caseId', as: 'case' });
  Invoice.belongsTo(User, { foreignKey: 'clientId', as: 'client' });
  
  // Payments
  Invoice.hasMany(Payment, { foreignKey: 'invoiceId', as: 'payments' });
  Payment.belongsTo(Invoice, { foreignKey: 'invoiceId', as: 'invoice' });
  
  // Time entries
  Case.hasMany(TimeEntry, { foreignKey: 'caseId', as: 'timeEntries' });
  TimeEntry.belongsTo(Case, { foreignKey: 'caseId', as: 'case' });
  TimeEntry.belongsTo(User, { foreignKey: 'lawyerId', as: 'lawyer' });
  TimeEntry.belongsTo(Invoice, { foreignKey: 'invoiceId', as: 'invoice' });
};

// Sync all models with database in correct order
const syncDatabase = async (force = false) => {
  try {
    // First create tables without foreign keys
    await User.sync({ force, hooks: false });
    await Case.sync({ force, hooks: false });
    await CaseLawyerAssignment.sync({ force, hooks: false });
    await CaseStatusHistory.sync({ force, hooks: false });
    await Communication.sync({ force, hooks: false });
    await Document.sync({ force, hooks: false });
    await Hearing.sync({ force, hooks: false });
    await Task.sync({ force, hooks: false });
    await Invoice.sync({ force, hooks: false });
    await Payment.sync({ force, hooks: false });
    await TimeEntry.sync({ force, hooks: false });
    
    // Then define associations
    defineAssociations();
    
    console.log('Database synchronized successfully');
  } catch (error) {
    console.error('Error synchronizing database:', error);
    throw error;
  }
};

module.exports = {
  sequelize,
  User,
  Case,
  CaseLawyerAssignment,
  CaseStatusHistory,
  Communication,
  Document,
  Hearing,
  Task,
  TimeEntry,
  Invoice,
  Payment,
  syncDatabase
};