const express = require('express');
const router = express.Router();
const {
  getSiteContent,
  serveSiteMedia,
  uploadSiteImage,
  updateSiteContent,
  resetSiteContent,
} = require('../controllers/siteContentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.get('/', getSiteContent);
router.get('/media/:filename', serveSiteMedia);
router.post(
  '/upload-image',
  protect,
  authorize('admin'),
  upload.single('imageFile'),
  uploadSiteImage
);
router.put('/', protect, authorize('admin'), updateSiteContent);
router.post('/reset', protect, authorize('admin'), resetSiteContent);

module.exports = router;
