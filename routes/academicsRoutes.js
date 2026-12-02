const express = require('express');
const router = express.Router();
const { protect, authorizePermission } = require('../middleware/authMiddleware');
const { 
  getAcademicDashboardStats,
  getAcademicTeachers,
  // Classes
  createClass, getClasses, updateClass, deleteClass, assignSectionToClass,
  // Sections
  createSection, getSections, updateSection, deleteSection,
  // Subjects
  createSubject, getSubjects, updateSubject, deleteSubject,
  // Sessions
  getSessions, createSession, updateSession, setCurrentSession, deleteSession,
  // Subject Assignments
  assignSubjectsToClass, assignSubjectsBulk,
  // Teacher Assignments
  getClassTeacherAssignments, assignClassTeacher, deleteClassTeacherAssignment,
  // Electives
  getStudentsForElectives, assignStudentElectives, bulkAssignElectives,
  // Period Sets
  getPeriodSets, createPeriodSet, updatePeriodSet, deletePeriodSet,
  // Timetable
  getTimetable, saveTimetableSlot, deleteTimetableSlot,
  // Promotion & Rollover
  getEligibleStudentsForPromotion, promoteStudents, executeYearEndRollover
} = require('../controllers/academicsController');

router.use(protect);

// Dashboard & Shared Academic Reference Reads (accessible to authenticated users incl. students/teachers)
router.get('/dashboard-stats', authorizePermission('academics', 'view'), getAcademicDashboardStats);
router.get('/teachers', getAcademicTeachers);

// Class Routes
router.get('/classes', getClasses);
router.post('/classes', authorizePermission('academics.classes', 'create'), createClass);
router.put('/classes/:id', authorizePermission('academics.classes', 'edit'), updateClass);
router.delete('/classes/:id', authorizePermission('academics.classes', 'delete'), deleteClass);
router.post('/classes/assign-section', authorizePermission('academics.classes', 'edit'), assignSectionToClass);
router.post('/classes/:classId/assign-subjects', authorizePermission('academics.subjects', 'edit'), assignSubjectsToClass);
router.post('/classes/assign-subjects-bulk', authorizePermission('academics.subjects', 'edit'), assignSubjectsBulk);

// Section Routes
router.get('/sections', getSections);
router.post('/sections', authorizePermission('academics.classes', 'create'), createSection);
router.put('/sections/:id', authorizePermission('academics.classes', 'edit'), updateSection);
router.delete('/sections/:id', authorizePermission('academics.classes', 'delete'), deleteSection);

// Subject Routes
router.get('/subjects', getSubjects);
router.post('/subjects', authorizePermission('academics.subjects', 'create'), createSubject);
router.put('/subjects/:id', authorizePermission('academics.subjects', 'edit'), updateSubject);
router.delete('/subjects/:id', authorizePermission('academics.subjects', 'delete'), deleteSubject);

// Session Routes
router.get('/sessions', getSessions);
router.post('/sessions', authorizePermission('academics.sessions', 'create'), createSession);
router.put('/sessions/:id', authorizePermission('academics.sessions', 'edit'), updateSession);
router.put('/sessions/:id/set-current', authorizePermission('academics.sessions', 'edit'), setCurrentSession);
router.delete('/sessions/:id', authorizePermission('academics.sessions', 'delete'), deleteSession);

// Class Teacher Assignment Routes
router.get('/class-teachers', authorizePermission('academics', 'view'), getClassTeacherAssignments);
router.post('/class-teachers', authorizePermission('academics.assign_teachers', 'edit'), assignClassTeacher);
router.delete('/class-teachers/:id', authorizePermission('academics.assign_teachers', 'delete'), deleteClassTeacherAssignment);

// Elective Assignment Routes
router.get('/electives/students', authorizePermission('academics', 'view'), getStudentsForElectives);
router.post('/electives/assign', authorizePermission('academics.subjects', 'edit'), assignStudentElectives);
router.post('/electives/bulk-assign', authorizePermission('academics.subjects', 'edit'), bulkAssignElectives);

// Period Set Routes
router.get('/periods', getPeriodSets);
router.post('/periods', authorizePermission('academics.timetable', 'create'), createPeriodSet);
router.put('/periods/:id', authorizePermission('academics.timetable', 'edit'), updatePeriodSet);
router.delete('/periods/:id', authorizePermission('academics.timetable', 'delete'), deletePeriodSet);

// Timetable Routes
router.get('/timetable', getTimetable);
router.post('/timetable/save-slot', authorizePermission('academics.timetable', 'edit'), saveTimetableSlot);
router.delete('/timetable/slot/:id', authorizePermission('academics.timetable', 'delete'), deleteTimetableSlot);

// Promotion & Rollover Routes
router.get('/promote/eligible-students', authorizePermission('academics.promote', 'view'), getEligibleStudentsForPromotion);
router.post('/promote/execute', authorizePermission('academics.promote', 'manage'), promoteStudents);
router.post('/rollover/execute', authorizePermission('academics.promote', 'manage'), executeYearEndRollover);

module.exports = router;
