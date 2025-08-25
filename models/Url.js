const mongoose = require('mongoose');

const urlSchema = new mongoose.Schema({
  urlOriginal: {
    type: String,
    required: true
  },
  urlAcortada: {
    type: String,
    required: true,
    unique: true
  },
  clicks: {
    type: Number,
    required: true,
    default: 0
  },
  fechaCreacion: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Url', urlSchema);