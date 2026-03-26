const { Case, Hearing, Task, Document, sequelize } = require('../models');

exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    
    let stats = {};
    
    if (userRole === 'client') {
      // Client dashboard stats
      stats.totalCases = await Case.count({ where: { clientId: userId } });
      stats.upcomingHearings = await Hearing.count({
        include: [{
          model: Case,
          where: { clientId: userId },
          attributes: []
        }],
        where: {
          hearingDate: { [sequelize.Op.gte]: new Date() },
          status: 'scheduled'
        }
      });
    } else if (userRole === 'lawyer') {
      // Lawyer dashboard stats
      stats.totalCases = await sequelize.models.CaseLawyerAssignment.count({ 
        where: { lawyerId: userId, isActive: true } 
      });
      
      stats.upcomingHearings = await Hearing.count({
        include: [{
          model: Case,
          include: [{
            model: sequelize.models.CaseLawyerAssignment,
            where: { lawyerId: userId, isActive: true },
            attributes: []
          }],
          attributes: []
        }],
        where: {
          hearingDate: { [sequelize.Op.gte]: new Date() },
          status: 'scheduled'
        }
      });
    }
    
    // Common stats for all roles
    stats.pendingTasks = await Task.count({ 
      where: { 
        assignedTo: userId,
        status: 'pending'
      } 
    });
    
    stats.newDocuments = await Document.count({
      where: {
        uploadedBy: userId,
        uploadDate: { [sequelize.Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
      }
    });
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard stats',
      error: error.message
    });
  }
};