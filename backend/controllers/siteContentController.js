const path = require('path');
const fs = require('fs');
const SiteContent = require('../models/SiteContent');
const { DEFAULT_SITE_CONTENT, deepMergeContent } = require('../config/defaultSiteContent');
const { processUploadedFiles } = require('../middleware/uploadMiddleware');

const ALLOWED_SECTIONS = Object.keys(DEFAULT_SITE_CONTENT);

// @desc    Get full site text content (merged with defaults)
// @route   GET /api/site-content
// @access  Public
const getSiteContent = async (_req, res, next) => {
  try {
    const doc = await SiteContent.findOne({ key: 'default' }).lean();
    const merged = deepMergeContent(DEFAULT_SITE_CONTENT, doc?.sections || {});

    res.status(200).json({
      success: true,
      content: merged,
      updatedAt: doc?.updatedAt || null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Serve locally uploaded site content images (hero slides, etc.)
// @route   GET /api/site-content/media/:filename
// @access  Public
const serveSiteMedia = async (req, res, next) => {
  try {
    const safeFileName = path.basename(req.params.filename || '');
    if (!safeFileName || safeFileName.startsWith('.')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid image reference.',
      });
    }

    const doc = await SiteContent.findOne({
      key: 'default',
      uploadedMedia: safeFileName,
    }).select('_id');

    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Requested site image was not found.',
      });
    }

    const filePath = path.join(__dirname, '../uploads', safeFileName);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'Site image is unavailable on local storage.',
      });
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.sendFile(filePath);
  } catch (error) {
    return next(error);
  }
};

// @desc    Upload an image for site content (e.g., Hero Showcase slides)
// @route   POST /api/site-content/upload-image
// @access  Private/Admin
const uploadSiteImage = async (req, res, next) => {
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
        message: 'Only JPG and PNG images are supported.',
      });
    }

    const processed = await processUploadedFiles([req.file]);
    const uploaded = processed[0];

    const isCloudUrl = uploaded.url.startsWith('http://') || uploaded.url.startsWith('https://');
    const publicUrl = isCloudUrl
      ? uploaded.url
      : `/api/site-content/media/${uploaded.fileName}`;

    if (!isCloudUrl && uploaded.fileName) {
      let doc = await SiteContent.findOne({ key: 'default' });
      if (!doc) {
        doc = await SiteContent.create({
          key: 'default',
          sections: JSON.parse(JSON.stringify(DEFAULT_SITE_CONTENT)),
          uploadedMedia: [uploaded.fileName],
          updatedBy: req.user._id,
        });
      } else {
        if (!Array.isArray(doc.uploadedMedia)) doc.uploadedMedia = [];
        if (!doc.uploadedMedia.includes(uploaded.fileName)) {
          doc.uploadedMedia.push(uploaded.fileName);
        }
        await doc.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Image uploaded successfully.',
      imageUrl: publicUrl,
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Update a specific section or full site content
// @route   PUT /api/site-content
// @access  Private/Admin
const updateSiteContent = async (req, res, next) => {
  try {
    const { section, data, sections } = req.body;

    let doc = await SiteContent.findOne({ key: 'default' });
    if (!doc) {
      doc = await SiteContent.create({
        key: 'default',
        sections: JSON.parse(JSON.stringify(DEFAULT_SITE_CONTENT)),
        updatedBy: req.user._id,
      });
    }

    const currentSections = deepMergeContent(DEFAULT_SITE_CONTENT, doc.sections || {});

    if (section && ALLOWED_SECTIONS.includes(section) && data && typeof data === 'object') {
      currentSections[section] = deepMergeContent(DEFAULT_SITE_CONTENT[section], data);
    } else if (sections && typeof sections === 'object') {
      for (const secKey of ALLOWED_SECTIONS) {
        if (sections[secKey] && typeof sections[secKey] === 'object') {
          currentSections[secKey] = deepMergeContent(
            DEFAULT_SITE_CONTENT[secKey],
            sections[secKey]
          );
        }
      }
    } else {
      return res.status(400).json({
        success: false,
        message: 'Provide a valid section name and data object, or a sections payload.',
      });
    }

    doc.sections = currentSections;
    doc.updatedBy = req.user._id;
    doc.markModified('sections');
    await doc.save();

    res.status(200).json({
      success: true,
      message: section
        ? `Saved "${section}" page content successfully.`
        : 'Saved website content successfully.',
      content: currentSections,
      updatedAt: doc.updatedAt,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset a specific section (or all sections) back to default text
// @route   POST /api/site-content/reset
// @access  Private/Admin
const resetSiteContent = async (req, res, next) => {
  try {
    const { section } = req.body || {};

    let doc = await SiteContent.findOne({ key: 'default' });
    if (!doc) {
      doc = await SiteContent.create({
        key: 'default',
        sections: JSON.parse(JSON.stringify(DEFAULT_SITE_CONTENT)),
        updatedBy: req.user._id,
      });
    }

    const currentSections = deepMergeContent(DEFAULT_SITE_CONTENT, doc.sections || {});

    if (section && ALLOWED_SECTIONS.includes(section)) {
      currentSections[section] = JSON.parse(JSON.stringify(DEFAULT_SITE_CONTENT[section]));
    } else {
      for (const secKey of ALLOWED_SECTIONS) {
        currentSections[secKey] = JSON.parse(JSON.stringify(DEFAULT_SITE_CONTENT[secKey]));
      }
    }

    doc.sections = currentSections;
    doc.updatedBy = req.user._id;
    doc.markModified('sections');
    await doc.save();

    res.status(200).json({
      success: true,
      message: section
        ? `Reset "${section}" content back to defaults.`
        : 'Reset all website content back to defaults.',
      content: currentSections,
      updatedAt: doc.updatedAt,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSiteContent,
  serveSiteMedia,
  uploadSiteImage,
  updateSiteContent,
  resetSiteContent,
};
