const mongoose = require('mongoose');
const PricingPackage = require('../models/PricingPackage');

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const parseFeatures = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

// @desc    Get active public pricing packages
// @route   GET /api/pricing-packages
// @access  Public
const getPublicPricingPackages = async (_req, res, next) => {
  try {
    const packages = await PricingPackage.find({ isActive: true }).sort({
      displayOrder: 1,
      createdAt: 1,
    });

    res.status(200).json({
      success: true,
      count: packages.length,
      packages,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all pricing packages (including hidden) for Admin
// @route   GET /api/pricing-packages/manage
// @access  Private/Admin
const getAdminPricingPackages = async (_req, res, next) => {
  try {
    const packages = await PricingPackage.find({}).sort({
      displayOrder: 1,
      createdAt: 1,
    });

    res.status(200).json({
      success: true,
      count: packages.length,
      packages,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new pricing package
// @route   POST /api/pricing-packages
// @access  Private/Admin
const createPricingPackage = async (req, res, next) => {
  try {
    const {
      code,
      name,
      slug,
      badge,
      price,
      priceSuffix,
      billingNote,
      description,
      features,
      ctaLabel,
      featured,
      isActive,
      displayOrder,
    } = req.body;

    if (!name || !description || price === undefined || price === '') {
      return res.status(400).json({
        success: false,
        message: 'Please provide package name, price, and description.',
      });
    }

    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        success: false,
        message: 'Package price must be a valid non-negative number.',
      });
    }

    let finalSlug = slug ? slugify(slug) : slugify(name);
    const existingSlug = await PricingPackage.findOne({ slug: finalSlug });
    if (existingSlug) {
      finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
    }

    const pkg = await PricingPackage.create({
      code: (code || 'TIER // 01').trim(),
      name: name.trim(),
      slug: finalSlug,
      badge: (badge || 'Standard Package').trim(),
      price: numericPrice,
      priceSuffix: (priceSuffix || '/ BASE').trim(),
      billingNote: (billingNote || 'One-Time Project Base Rate').trim(),
      description: description.trim(),
      features: parseFeatures(features),
      ctaLabel: (ctaLabel || 'Request Custom Quotation').trim(),
      featured: Boolean(featured),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      displayOrder: Number.isFinite(Number(displayOrder)) ? Number(displayOrder) : 0,
    });

    res.status(201).json({
      success: true,
      message: 'Pricing package created successfully.',
      package: pkg,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a pricing package
// @route   PUT /api/pricing-packages/:id
// @access  Private/Admin
const updatePricingPackage = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pricing package ID.',
      });
    }

    const pkg = await PricingPackage.findById(id);
    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: 'Pricing package not found.',
      });
    }

    const {
      code,
      name,
      badge,
      price,
      priceSuffix,
      billingNote,
      description,
      features,
      ctaLabel,
      featured,
      isActive,
      displayOrder,
    } = req.body;

    if (code !== undefined) pkg.code = code.trim() || pkg.code;
    if (name !== undefined) pkg.name = name.trim();
    if (badge !== undefined) pkg.badge = badge.trim();
    if (price !== undefined && price !== '') {
      const numericPrice = Number(price);
      if (!Number.isFinite(numericPrice) || numericPrice < 0) {
        return res.status(400).json({
          success: false,
          message: 'Package price must be a valid non-negative number.',
        });
      }
      pkg.price = numericPrice;
    }
    if (priceSuffix !== undefined) pkg.priceSuffix = priceSuffix.trim() || '/ BASE';
    if (billingNote !== undefined) pkg.billingNote = billingNote.trim();
    if (description !== undefined) pkg.description = description.trim();
    if (features !== undefined) pkg.features = parseFeatures(features);
    if (ctaLabel !== undefined) pkg.ctaLabel = ctaLabel.trim() || 'Request Custom Quotation';
    if (featured !== undefined) pkg.featured = Boolean(featured);
    if (isActive !== undefined) pkg.isActive = Boolean(isActive);
    if (displayOrder !== undefined && Number.isFinite(Number(displayOrder))) {
      pkg.displayOrder = Number(displayOrder);
    }

    await pkg.save();

    res.status(200).json({
      success: true,
      message: 'Pricing package updated successfully.',
      package: pkg,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a pricing package
// @route   DELETE /api/pricing-packages/:id
// @access  Private/Admin
const deletePricingPackage = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pricing package ID.',
      });
    }

    const pkg = await PricingPackage.findByIdAndDelete(id);
    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: 'Pricing package not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Pricing package deleted permanently.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicPricingPackages,
  getAdminPricingPackages,
  createPricingPackage,
  updatePricingPackage,
  deletePricingPackage,
};
