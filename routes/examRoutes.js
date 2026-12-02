const express = require('express');
const router = express.Router();
const { protect, authorizePermission } = require('../middleware/authMiddleware');
const {
  getExamDashboardStats,
  getExams,
  getExamById,
  createExam,
  updateExam,
  deleteExam,
  getExamTypes,
  createExamType,
  updateExamType,
  deleteExamType,
  getExamGrades,
  createExamGrade,
  updateExamGrade,
  deleteExamGrade,
  getCocurricularAreas,
  createCocurricularArea,
  deleteCocurricularArea,
  getCocurricularGrades,
  saveCocurricularGrades,
  getExamSchedules,
  saveExamSchedule,
  deleteExamSchedule,
  getMarks,
  saveMarksBatch,
  getStudentMarksheet,
  getClassMarksheets,
  updateStudentMarksheet,
  getAdmitCards,
  updateAdmitCard,
  generateAdmitCardsBatch,
  deleteAdmitCard,
  uploadMarksheet,
  getUploadedMarksheets,
  updateUploadedMarksheet,
  deleteUploadedMarksheet
} = require('../controllers/examController');

router.use(protect);

// Dashboard
router.get('/dashboard-stats', authorizePermission('exams', 'view'), getExamDashboardStats);

// Exam Types
router.get('/types', authorizePermission('exams', 'view'), getExamTypes);
router.post('/types', authorizePermission('exams.types', 'create'), createExamType);
router.put('/types/:id', authorizePermission('exams.types', 'edit'), updateExamType);
router.delete('/types/:id', authorizePermission('exams.types', 'delete'), deleteExamType);

// Grades
router.get('/grades', authorizePermission('exams', 'view'), getExamGrades);
router.post('/grades', authorizePermission('exams.grades', 'create'), createExamGrade);
router.put('/grades/:id', authorizePermission('exams.grades', 'edit'), updateExamGrade);
router.delete('/grades/:id', authorizePermission('exams.grades', 'delete'), deleteExamGrade);

// Cocurricular
router.get('/cocurricular', authorizePermission('exams', 'view'), getCocurricularAreas);
router.post('/cocurricular', authorizePermission('exams.marks', 'create'), createCocurricularArea);
router.delete('/cocurricular/:id', authorizePermission('exams.marks', 'delete'), deleteCocurricularArea);
router.get('/cocurricular-grades', authorizePermission('exams', 'view'), getCocurricularGrades);
router.post('/cocurricular-grades', authorizePermission('exams.marks', 'edit'), saveCocurricularGrades);

// Schedules / Datesheet (students/parents & teachers may also read schedules)
router.get('/schedules', getExamSchedules);
router.post('/schedules', authorizePermission('exams.datesheet', 'create'), saveExamSchedule);
router.delete('/schedules/:id', authorizePermission('exams.datesheet', 'delete'), deleteExamSchedule);

// Marks Entry
router.get('/marks', authorizePermission('exams', 'view'), getMarks);
router.post('/marks', authorizePermission('exams.marks', 'edit'), saveMarksBatch);

// Marksheet & Admit Cards (GET /marksheet may be viewed by students/parents or exams.view)
router.get('/marksheet', getStudentMarksheet);
router.put('/marksheet/student', authorizePermission('exams.report_cards', 'edit'), updateStudentMarksheet);
router.get('/class-marksheets', authorizePermission('exams', 'view'), getClassMarksheets);

// Admit Cards Full CRUD
router.get('/admit-cards', getAdmitCards);
router.post('/admit-cards/generate', authorizePermission('exams.admit_cards', 'create'), generateAdmitCardsBatch);
router.put('/admit-cards/:id', authorizePermission('exams.admit_cards', 'edit'), updateAdmitCard);
router.patch('/admit-cards/:id', authorizePermission('exams.admit_cards', 'edit'), updateAdmitCard);
router.delete('/admit-cards/:id', authorizePermission('exams.admit_cards', 'delete'), deleteAdmitCard);

// Uploaded Marksheets
router.get('/uploaded-marksheets', getUploadedMarksheets);
router.post('/upload-marksheet', authorizePermission('exams.report_cards', 'create'), uploadMarksheet);
router.put('/uploaded-marksheets/:id', authorizePermission('exams.report_cards', 'edit'), updateUploadedMarksheet);
router.patch('/uploaded-marksheets/:id', authorizePermission('exams.report_cards', 'edit'), updateUploadedMarksheet);
router.delete('/uploaded-marksheets/:id', authorizePermission('exams.report_cards', 'delete'), deleteUploadedMarksheet);

// Exams Core CRUD (GET list readable by students/teachers/parents)
router.get('/', getExams);
router.post('/', authorizePermission('exams.datesheet', 'create'), createExam);
router.get('/:id', getExamById);
router.put('/:id', authorizePermission('exams.datesheet', 'edit'), updateExam);
router.patch('/:id', authorizePermission('exams.datesheet', 'edit'), updateExam);
router.delete('/:id', authorizePermission('exams.datesheet', 'delete'), deleteExam);

// Backward Compatibility aliases
router.get('/exam-schedule', getExams);
router.post('/exam-schedule', authorizePermission('exams.datesheet', 'create'), createExam);
router.get('/results', getMarks);
router.post('/results', authorizePermission('exams.marks', 'edit'), saveMarksBatch);

module.exports = router;
