const express = require('express');
const router = express.Router();
const {
  getPublicPricingPackages,
  getAdminPricingPackages,
  createPricingPackage,
  updatePricingPackage,
  deletePricingPackage,
} = require('../controllers/pricingController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getPublicPricingPackages);
router.get('/manage', protect, authorize('admin'), getAdminPricingPackages);
router.post('/', protect, authorize('admin'), createPricingPackage);
router.put('/:id', protect, authorize('admin'), updatePricingPackage);
router.delete('/:id', protect, authorize('admin'), deletePricingPackage);

module.exports = router;
