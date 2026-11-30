const mongoose = require('mongoose');

const CropRecordSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Crop record must belong to a farmer']
    },
    cropType: {
      type: String,
      required: [true, 'Crop type is required'],
      trim: true,
      default: 'Tomato'
    },
    variety: {
      type: String,
      trim: true,
      default: 'Pusa Ruby / Hybrid Tomato'
    },
    plotName: {
      type: String,
      required: [true, 'Plot name or field identifier is required'],
      trim: true
    },
    areaAcres: {
      type: Number,
      required: [true, 'Cultivation area in acres is required'],
      min: [0.01, 'Area must be at least 0.01 acres']
    },
    sowingDate: {
      type: Date,
      default: Date.now
    },
    soilType: {
      type: String,
      enum: ['Alluvial', 'Black', 'Red', 'Laterite', 'Loamy', 'Sandy', 'Clay', 'Other'],
      default: 'Loamy'
    },
    irrigationType: {
      type: String,
      enum: ['Drip', 'Sprinkler', 'Flood', 'Rainfed', 'Furrow'],
      default: 'Drip'
    },
    status: {
      type: String,
      enum: ['active', 'harvested', 'fallow'],
      default: 'active'
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

CropRecordSchema.index({ farmerId: 1, status: 1 });

module.exports = mongoose.model('CropRecord', CropRecordSchema);
