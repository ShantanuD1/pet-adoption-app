const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const petSchema = new Schema({
  name: { type: String, required: true },
  type: String,
  breed: String,
  age: String,
  gender: String,
  location: String,
  description: String,
  medical: String,
  images: [String],
  
  status: { type: String, enum: ['Available','Pending','Adopted'], default: 'Available' },
  adoptionCount: { type: Number, default: 0 }, // track number of applications
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Update timestamp before saving
petSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Pet', petSchema);
