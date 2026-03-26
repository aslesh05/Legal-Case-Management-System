const express = require('express');
const router = express.Router();
const caseController = require('../controllers/caseController');
const { body } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');

// Validation rules
const caseValidation = [
  body('title')
    .isLength({ min: 5, max: 255 })
    .withMessage('Title must be between 5 and 255 characters'),
  body('caseType')
    .isIn(['criminal', 'civil', 'family', 'corporate', 'personal_injury', 'divorce', 'other'])
    .withMessage('Invalid case type'),
  body('filingDate')
    .isISO8601()
    .withMessage('Invalid filing date')
];

// Routes
router.get('/my-cases', auth, authorize('client'), caseController.getClientCases);
router.get('/assigned-cases', auth, authorize('lawyer'), caseController.getLawyerCases);
router.get('/:id', auth, caseController.getCase);
router.post('/', auth, authorize('client'), caseValidation, caseController.createCase);

module.exports = router;