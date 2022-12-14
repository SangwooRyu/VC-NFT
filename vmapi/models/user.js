const { get, isInteger } = require('lodash');
const moment = require('moment');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Schema = mongoose.Schema;
const timestamps = require('mongoose-timestamp');
const paginate = require('mongoose-paginate-v2');

const UserSchema = new Schema({
  avatar: { type: mongoose.Schema.Types.ObjectId, ref: 'Avatar' },
  email: { type: String, required: true, unique: true },
  name: String,
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true, minlength: 8 },
  passwordExpired: Number,  // 비밀번호 만료를 위해 추가 : seconds since 1970.1.1 00:00:00 UTC
  rememberMe: String,
  pwdToken: String,
  isAdmin: { type: Boolean, default: false },
  background: String,
  site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site' },
  delete_yn: { type: Boolean, default: false },
  email_verified: { type: Boolean, default: false },
  birthDate: Date,
  phoneNumber: {type: String, default: "01000000000"},
  personalDataConsent: {type: Number,default: 0 },// 0: Unapproved, 1: Approved, 2: Denied
  profileImageUrl: String,
  otp: String,
  metamaskAccount: String,
}, {
  minimize: false,
});

UserSchema.index({ updatedAt: 1 });
UserSchema.index({ email: 1 });
UserSchema.index({ username: 1 });
UserSchema.index({ name: 1 });
UserSchema.index({ rememberMe: 1 });
UserSchema.index({ delete_yn: 1 });
UserSchema.index({ metamaskAccount: 1 });
UserSchema.plugin(paginate);
UserSchema.plugin(timestamps);

UserSchema.statics.setLicense = function(req, bool) {
  req.userLicense = bool;
}

UserSchema.statics.checkLicense = function checkLicense(req) {
  if (!req.user) return false;
  
  const { DEFAULT_SITE_ID } = process.env;
  return (
    req.userLicense ||
    req.user.isAdmin ||
    get(req.site, 'site_id', DEFAULT_SITE_ID) === get(req.user, 'site.site_id', DEFAULT_SITE_ID)
  );
};
UserSchema.statics.hashPassword = password =>
  bcrypt.hashSync(password, bcrypt.genSaltSync(8), null);
UserSchema.statics.verifyPassword = function verifyPassword(user, password) {
  return bcrypt.compareSync(password, user.password);
};
UserSchema.statics.passwordExpired = (date) => moment(date).add(3, 'months').unix();
// UserSchema.statics.passwordExpired = (date) => moment(date).add(1, 'minutes').unix();

module.exports = mongoose.model('User', UserSchema);
