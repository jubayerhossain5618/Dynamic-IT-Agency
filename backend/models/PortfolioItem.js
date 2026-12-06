const mongoose = require('mongoose');

const portfolioItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Project slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    tag: {
      type: String,
      default: 'Client Project',
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Project category is required'],
      trim: true,
    },
    clientName: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Short project summary is required'],
      trim: true,
      maxlength: [400, 'Short summary cannot exceed 400 characters'],
    },
    details: {
      type: String,
      required: [true, 'Detailed project overview is required'],
      trim: true,
    },
    deliverables: {
      type: [String],
      default: [],
    },
    technologies: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      required: [true, 'Project cover image URL is required'],
      trim: true,
    },
    imageFileName: {
      type: String,
      default: '',
      trim: true,
    },
    liveUrl: {
      type: String,
      default: '',
      trim: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

portfolioItemSchema.index({ isActive: 1, isFeatured: -1, displayOrder: 1 });
portfolioItemSchema.index({ category: 1 });

module.exports = mongoose.model('PortfolioItem', portfolioItemSchema);
