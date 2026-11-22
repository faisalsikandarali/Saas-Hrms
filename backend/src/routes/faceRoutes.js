const express = require('express');
const router = express.Router();
const multer = require('multer');
const faceController = require('../controllers/faceController');
const { optionalAuthenticate } = require('../middleware/authMiddleware');

// Multer memory storage for direct image buffer analysis (fastest, no disk I/O lag)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10 MB limit
  }
});

/**
 * Public & Terminal Routes (Biometric terminals & camera registration)
 */
// 1. Register face (Accepts multipart 'image' file or 'image_base64' in body)
router.post('/register', upload.single('image'), faceController.registerFace);

// 2. Recognize face (Accepts multipart 'image' file or 'image_base64' in body)
router.post('/recognize', upload.single('image'), faceController.recognizeFace);

// 3. Verify specific face (1:1 Verification)
router.post('/verify', upload.single('image'), faceController.verifyFace);

// 4. Contactless Biometric Face Attendance (Automatic Check-in / Check-out with overtime)
router.post('/checkin', optionalAuthenticate, upload.single('image'), faceController.attendanceFaceScan);
router.post('/attendance', optionalAuthenticate, upload.single('image'), faceController.attendanceFaceScan);

// 5. Get list of registered employee faces
router.get('/registered', faceController.getRegisteredFaces);

// 6. Engine Status & Health
router.get('/status', faceController.getStatus);

// 7. Delete face profile for re-enrollment
router.delete('/:employeeId', faceController.removeFace);

// 8. Self-Service Face Enrollment Link System
router.post('/enrollment-link/:employeeId', faceController.generateEnrollmentLink);
router.get('/enrollment-link/verify/:token', faceController.verifyEnrollmentToken);
router.post('/self-enroll/:token', upload.single('image'), faceController.selfEnrollFace);

// 9. Camera endpoints for browser compatibility
router.get('/camera/start', (req, res) => res.json({ success: true, message: "Camera initialized" }));
router.get('/camera/stop', (req, res) => res.json({ success: true, message: "Camera stopped" }));

module.exports = router;
