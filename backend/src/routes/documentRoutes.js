const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const {
  uploadDocument,
  getDocuments,
  getDocumentById,
  downloadDocument,
  updateDocument,
  uploadNewVersion,
  deleteDocument,
  hardDeleteDocument,
  getDocumentStatistics,
  cleanupExpiredDocuments
} = require('../controllers/documentController');

// ============ Document Upload Routes ============
router.post('/upload', authenticate, upload.single('file'), uploadDocument);
router.post('/:id/version', authenticate, upload.single('file'), uploadNewVersion);

// ============ Document Retrieval Routes ============
router.get('/', authenticate, getDocuments);
router.get('/statistics', authenticate, authorize('super_admin', 'hr_manager'), getDocumentStatistics);
router.get('/:id', authenticate, getDocumentById);
router.get('/:id/download', authenticate, downloadDocument);

// ============ Document Management Routes ============
router.patch('/:id', authenticate, updateDocument);
router.delete('/:id', authenticate, deleteDocument);

// ============ Admin Routes ============
router.delete('/:id/hard', authenticate, authorize('super_admin'), hardDeleteDocument);
router.delete('/cleanup/expired', authenticate, authorize('super_admin'), cleanupExpiredDocuments);

module.exports = router;