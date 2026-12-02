const express = require('express');
const router = express.Router();
const { protect, authorizePermission } = require('../middleware/authMiddleware');
const { 
  createLead, 
  getLeads, 
  getLeadStats,
  seedSampleLeads,
  updateLeadStatus, 
  convertLeadToStudent,
  deleteLead 
} = require('../controllers/leadController');

router.use(protect);

router.get('/stats', authorizePermission('leads', 'view'), getLeadStats);
router.post('/seed', authorizePermission('leads', 'create'), seedSampleLeads);
router.post('/', authorizePermission('leads', 'create'), createLead);
router.get('/', authorizePermission('leads', 'view'), getLeads);
router.put('/:id', authorizePermission('leads', 'edit'), updateLeadStatus);
router.patch('/:id', authorizePermission('leads', 'edit'), updateLeadStatus);
router.post('/:id/convert', authorizePermission(['leads.convert.manage', 'leads.edit']), convertLeadToStudent);
router.delete('/:id', authorizePermission('leads', 'delete'), deleteLead);

module.exports = router;

