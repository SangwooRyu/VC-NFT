const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const paginate = require('mongoose-paginate-v2');
const timestamps = require('mongoose-timestamp');

const NFTSchema = new Schema({
  image: { type: Buffer, required: true },  // original
  contentType: { type: String, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  nftname: { type: String },
  username: { type: String },
  filename: { type: String },
  metadata: { type: mongoose.Schema.Types.Mixed },
  delete_yn: { type: Boolean, default: false },
  isPublic: { type: Boolean, default: true },
  v: { type: Number, default: 1 }
}, {
  minimize: false,
});

NFTSchema.index({ updatedAt: -1 });
NFTSchema.index({ owner: 1 });
NFTSchema.index({ delete_yn: 1 });
NFTSchema.index({ isPublic: 1 });
NFTSchema.plugin(paginate);
NFTSchema.plugin(timestamps);

module.exports = mongoose.model('NFT', NFTSchema);
