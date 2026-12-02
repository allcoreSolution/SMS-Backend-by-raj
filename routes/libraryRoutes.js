const express = require('express');
const router = express.Router();
const { protect, authorizePermission } = require('../middleware/authMiddleware');
const { 
  addBook, 
  getBooks, 
  updateBook, 
  deleteBook, 
  issueBook, 
  getIssuedBooks, 
  returnBook,
  getCategories,
  addCategory,
  deleteCategory,
  getRequests,
  addRequest,
  updateRequestStatus,
  getLibraryStats
} = require('../controllers/libraryController');

router.use(protect);

// Books CRUD (authenticated users can browse catalog; mutations require library permissions)
router.post('/books', authorizePermission('library.books', 'create'), addBook);
router.get('/books', getBooks);
router.put('/books/:id', authorizePermission('library.books', 'edit'), updateBook);
router.delete('/books/:id', authorizePermission('library.books', 'delete'), deleteBook);

// Issue & Return Circulation
router.post('/issue', authorizePermission('library.circulation', 'create'), issueBook);
router.get('/issue', authorizePermission('library.circulation', 'view'), getIssuedBooks);
router.get('/issues', authorizePermission('library.circulation', 'view'), getIssuedBooks);
router.put('/return/:issueId', authorizePermission('library.circulation', 'edit'), returnBook);

// Categories
router.get('/categories', getCategories);
router.post('/categories', authorizePermission('library.books', 'create'), addCategory);
router.delete('/categories/:id', authorizePermission('library.books', 'delete'), deleteCategory);

// Requests (authenticated users can request books; approving requires library.circulation)
router.get('/requests', getRequests);
router.post('/requests', addRequest);
router.put('/requests/:id', authorizePermission('library.circulation', 'edit'), updateRequestStatus);

// Statistics
router.get('/stats', authorizePermission('library', 'view'), getLibraryStats);

module.exports = router;
