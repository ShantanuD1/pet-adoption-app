const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
  name: String,
  email: { type: String, unique: true, required: true },
  password: String,
  role: { type: String, enum: ['user','shelter','admin'], default: 'user' }
});

module.exports = mongoose.model('User', userSchema);
