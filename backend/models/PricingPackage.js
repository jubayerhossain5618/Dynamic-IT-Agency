const mongoose = require('mongoose');

const pricingPackageSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      default: 'TIER // 01',
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Package name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Package slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    badge: {
      type: String,
      default: 'Standard Package',
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Package price is required'],
      min: [0, 'Package price cannot be negative'],
    },
    priceSuffix: {
      type: String,
      default: '/ BASE',
      trim: true,
    },
    billingNote: {
      type: String,
      default: 'One-Time Project Base Rate',
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Package description is required'],
      trim: true,
      maxlength: [400, 'Description cannot exceed 400 characters'],
    },
    features: {
      type: [String],
      default: [],
    },
    ctaLabel: {
      type: String,
      default: 'Request Custom Quotation',
      trim: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

pricingPackageSchema.index({ isActive: 1, displayOrder: 1 });

module.exports = mongoose.model('PricingPackage', pricingPackageSchema);
