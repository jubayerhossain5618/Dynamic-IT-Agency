const express = require('express');
const router = express.Router();
const {
  getPublicPortfolio,
  getAdminPortfolio,
  servePortfolioMedia,
  uploadPortfolioImage,
  getPortfolioByIdOrSlug,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
} = require('../controllers/portfolioController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

// Public routes
router.get('/', getPublicPortfolio);
router.get('/media/:filename', servePortfolioMedia);

// Admin routes
router.get('/manage', protect, authorize('admin'), getAdminPortfolio);
router.post(
  '/upload-image',
  protect,
  authorize('admin'),
  upload.single('imageFile'),
  uploadPortfolioImage
);
router.post('/', protect, authorize('admin'), createPortfolioItem);
router.put('/:id', protect, authorize('admin'), updatePortfolioItem);
router.delete('/:id', protect, authorize('admin'), deletePortfolioItem);

// Single item lookup (placed after specific routes so /manage is never shadowed)
router.get('/:idOrSlug', getPortfolioByIdOrSlug);

module.exports = router;
