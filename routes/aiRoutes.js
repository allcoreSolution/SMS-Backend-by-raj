const express = require('express');
const router = express.Router();
const {
  chatWithAI,
  getKnowledgeBase,
  getSessions,
  clearSession,
  generateExamPaper,
  generateStudentRemarks,
  generateLessonPlan
} = require('../controllers/aiController');

router.post('/chat', chatWithAI);
router.get('/knowledge', getKnowledgeBase);
router.get('/sessions', getSessions);
router.delete('/sessions/:id', clearSession);

// 100% Free & Unlimited AI Academic Endpoints
router.post('/generate-exam-paper', generateExamPaper);
router.post('/generate-remarks', generateStudentRemarks);
router.post('/generate-lesson-plan', generateLessonPlan);

module.exports = router;
