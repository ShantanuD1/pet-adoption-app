const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const applicationSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User" }, // link to registered user
  pet: { type: Schema.Types.ObjectId, ref: "Pet", required: true },
  name: String,
  email: String,
  phone: String,
  address: String,
  housingType: String,
  existingPets: String,
  experience: String,
  reason: String,
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Application", applicationSchema);
