const SiteContent = require('../models/SiteContent');
const { DEFAULT_SITE_CONTENT, deepMergeContent } = require('../config/defaultSiteContent');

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
        ? `Saved "${section}" page text successfully.`
        : 'Saved website text content successfully.',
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
        ? `Reset "${section}" text back to defaults.`
        : 'Reset all website text back to defaults.',
      content: currentSections,
      updatedAt: doc.updatedAt,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSiteContent,
  updateSiteContent,
  resetSiteContent,
};
