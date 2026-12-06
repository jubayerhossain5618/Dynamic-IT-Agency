const express = require('express');
const router = express.Router();
const {
  getSiteContent,
  updateSiteContent,
  resetSiteContent,
} = require('../controllers/siteContentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getSiteContent);
router.put('/', protect, authorize('admin'), updateSiteContent);
router.post('/reset', protect, authorize('admin'), resetSiteContent);

module.exports = router;
