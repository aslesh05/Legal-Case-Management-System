const { Case, User, Document, Hearing, sequelize } = require('../models');
const { validationResult } = require('express-validator');

// Get all cases for a client
exports.getClientCases = async (req, res) => {
  try {
    const cases = await Case.findAll({
      where: { clientId: req.user.id },
      include: [
        {
          model: User,
          as: 'client',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    res.json({ success: true, data: cases });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching cases',
      error: error.message
    });
  }
};

// Get all cases for a lawyer
exports.getLawyerCases = async (req, res) => {
  try {
    const cases = await Case.findAll({
      include: [
        {
          model: User,
          as: 'client',
          attributes: ['id', 'firstName', 'lastName', 'email']
        },
        {
          model: User,
          as: 'lawyers',
          where: { id: req.user.id },
          through: { attributes: [] },
          attributes: []
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    res.json({ success: true, data: cases });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching cases',
      error: error.message
    });
  }
};

// Create a new case
exports.createCase = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const transaction = await sequelize.transaction();
  
  try {
    const { title, description, caseType, filingDate, court, judge, priority } = req.body;
    
    // Generate case number
    const year = new Date().getFullYear();
    const count = await Case.count({ where: { filingDate: { [sequelize.Op.like]: `${year}%` } } });
    const caseNumber = `CASE-${year}-${(count + 1).toString().padStart(4, '0')}`;
    
    const newCase = await Case.create({
      caseNumber,
      title,
      description,
      caseType,
      filingDate,
      court,
      judge,
      priority,
      clientId: req.user.id,
      status: 'open'
    }, { transaction });
    
    await transaction.commit();
    
    res.status(201).json({
      success: true,
      message: 'Case created successfully',
      data: newCase
    });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({
      success: false,
      message: 'Error creating case',
      error: error.message
    });
  }
};

// Get single case
exports.getCase = async (req, res) => {
  try {
    const caseId = req.params.id;
    const caseData = await Case.findByPk(caseId, {
      include: [
        {
          model: User,
          as: 'client',
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone']
        },
        {
          model: User,
          as: 'lawyers',
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone'],
          through: { attributes: ['role'] }
        },
        {
          model: Document,
          as: 'documents',
          limit: 10,
          order: [['uploadDate', 'DESC']]
        },
        {
          model: Hearing,
          as: 'hearings',
          limit: 10,
          order: [['hearingDate', 'DESC']]
        }
      ]
    });
    
    if (!caseData) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }
    
    // Check if user has access to this case
    if (req.user.role === 'client' && caseData.clientId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    res.json({ success: true, data: caseData });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching case',
      error: error.message
    });
  }
};