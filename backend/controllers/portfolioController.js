const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const PortfolioItem = require('../models/PortfolioItem');
const { processUploadedFiles } = require('../middleware/uploadMiddleware');

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const parseListInput = (value, splitComma = false) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    const splitter = splitComma ? /[\n,]+/ : /\n+/;
    return value
      .split(splitter)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const normalizeOptionalUrl = (raw) => {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  return `https://${trimmed}`;
};

// @desc    Get public active portfolio items
// @route   GET /api/portfolio
// @access  Public
const getPublicPortfolio = async (req, res, next) => {
  try {
    const { category, featured, search } = req.query;
    const filter = { isActive: true };

    if (category && category !== 'All' && category !== 'all') {
      filter.category = category;
    }

    if (featured === 'true') {
      filter.isFeatured = true;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { technologies: { $regex: search, $options: 'i' } },
      ];
    }

    const items = await PortfolioItem.find(filter).sort({
      displayOrder: 1,
      isFeatured: -1,
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all portfolio items (including hidden/inactive) for Admin
// @route   GET /api/portfolio/manage
// @access  Private/Admin
const getAdminPortfolio = async (req, res, next) => {
  try {
    const items = await PortfolioItem.find({}).sort({
      displayOrder: 1,
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Serve locally stored portfolio cover image (only verified PortfolioItem files)
// @route   GET /api/portfolio/media/:filename
// @access  Public
const servePortfolioMedia = async (req, res, next) => {
  try {
    const safeFileName = path.basename(req.params.filename || '');
    if (!safeFileName || safeFileName.startsWith('.')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid image reference.',
      });
    }

    const existsInPortfolio = await PortfolioItem.exists({
      imageFileName: safeFileName,
    });

    if (!existsInPortfolio) {
      return res.status(404).json({
        success: false,
        message: 'Requested portfolio image was not found.',
      });
    }

    const filePath = path.join(__dirname, '../uploads', safeFileName);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio image is unavailable on local storage.',
      });
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.sendFile(filePath);
  } catch (error) {
    return next(error);
  }
};

// @desc    Upload a portfolio cover image (Cloudinary or local fallback)
// @route   POST /api/portfolio/upload-image
// @access  Private/Admin
const uploadPortfolioImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a JPG or PNG image file to upload.',
      });
    }

    const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedImageTypes.includes(req.file.mimetype)) {
      if (req.file.path) {
        fs.unlink(req.file.path, () => {});
      }
      return res.status(400).json({
        success: false,
        message: 'Only JPG and PNG images are supported for portfolio covers.',
      });
    }

    const processed = await processUploadedFiles([req.file]);
    const uploaded = processed[0];

    const isCloudUrl = uploaded.url.startsWith('http://') || uploaded.url.startsWith('https://');
    const publicUrl = isCloudUrl
      ? uploaded.url
      : `/api/portfolio/media/${uploaded.fileName}`;

    return res.status(200).json({
      success: true,
      message: 'Portfolio image uploaded successfully.',
      imageUrl: publicUrl,
      imageFileName: isCloudUrl ? '' : uploaded.fileName,
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get single portfolio item by slug or ID
// @route   GET /api/portfolio/:idOrSlug
// @access  Public
const getPortfolioByIdOrSlug = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    let item = await PortfolioItem.findOne({ slug: idOrSlug.toLowerCase(), isActive: true });

    if (!item && mongoose.Types.ObjectId.isValid(idOrSlug)) {
      item = await PortfolioItem.findOne({ _id: idOrSlug, isActive: true });
    }

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Requested portfolio project was not found.',
      });
    }

    res.status(200).json({
      success: true,
      item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new portfolio item
// @route   POST /api/portfolio
// @access  Private/Admin
const createPortfolioItem = async (req, res, next) => {
  try {
    const {
      title,
      slug,
      tag,
      category,
      clientName,
      description,
      details,
      deliverables,
      technologies,
      image,
      imageFileName,
      liveUrl,
      displayOrder,
      isFeatured,
      isActive,
    } = req.body;

    if (!title || !category || !description || !details || !image) {
      return res.status(400).json({
        success: false,
        message:
          'Please provide title, category, short summary, detailed overview, and cover image URL.',
      });
    }

    let finalSlug = slug ? slugify(slug) : slugify(title);
    const existingSlug = await PortfolioItem.findOne({ slug: finalSlug });
    if (existingSlug) {
      finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
    }

    const item = await PortfolioItem.create({
      title: title.trim(),
      slug: finalSlug,
      tag: (tag || 'Client Project').trim(),
      category: category.trim(),
      clientName: (clientName || '').trim(),
      description: description.trim(),
      details: details.trim(),
      deliverables: parseListInput(deliverables, false),
      technologies: parseListInput(technologies, true),
      image: normalizeOptionalUrl(image),
      imageFileName: (imageFileName || '').trim(),
      liveUrl: normalizeOptionalUrl(liveUrl),
      displayOrder: Number.isFinite(Number(displayOrder)) ? Number(displayOrder) : 0,
      isFeatured: Boolean(isFeatured),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({
      success: true,
      message: 'Portfolio project added successfully.',
      item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a portfolio item
// @route   PUT /api/portfolio/:id
// @access  Private/Admin
const updatePortfolioItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid portfolio project ID.',
      });
    }

    const item = await PortfolioItem.findById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio project not found.',
      });
    }

    const {
      title,
      tag,
      category,
      clientName,
      description,
      details,
      deliverables,
      technologies,
      image,
      imageFileName,
      liveUrl,
      displayOrder,
      isFeatured,
      isActive,
    } = req.body;

    if (title !== undefined) item.title = title.trim();
    if (tag !== undefined) item.tag = tag.trim() || 'Client Project';
    if (category !== undefined) item.category = category.trim();
    if (clientName !== undefined) item.clientName = clientName.trim();
    if (description !== undefined) item.description = description.trim();
    if (details !== undefined) item.details = details.trim();
    if (deliverables !== undefined) item.deliverables = parseListInput(deliverables, false);
    if (technologies !== undefined) item.technologies = parseListInput(technologies, true);
    if (image !== undefined) item.image = normalizeOptionalUrl(image);
    if (imageFileName !== undefined) item.imageFileName = imageFileName.trim();
    if (liveUrl !== undefined) item.liveUrl = normalizeOptionalUrl(liveUrl);
    if (displayOrder !== undefined && Number.isFinite(Number(displayOrder))) {
      item.displayOrder = Number(displayOrder);
    }
    if (isFeatured !== undefined) item.isFeatured = Boolean(isFeatured);
    if (isActive !== undefined) item.isActive = Boolean(isActive);

    await item.save();

    res.status(200).json({
      success: true,
      message: 'Portfolio project updated successfully.',
      item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a portfolio item
// @route   DELETE /api/portfolio/:id
// @access  Private/Admin
const deletePortfolioItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid portfolio project ID.',
      });
    }

    const item = await PortfolioItem.findByIdAndDelete(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio project not found.',
      });
    }

    // Clean up local uploaded cover file if one existed
    if (item.imageFileName) {
      const safeFile = path.basename(item.imageFileName);
      const localPath = path.join(__dirname, '../uploads', safeFile);
      if (fs.existsSync(localPath)) {
        fs.unlink(localPath, () => {});
      }
    }

    res.status(200).json({
      success: true,
      message: 'Portfolio project deleted permanently.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicPortfolio,
  getAdminPortfolio,
  servePortfolioMedia,
  uploadPortfolioImage,
  getPortfolioByIdOrSlug,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
};
