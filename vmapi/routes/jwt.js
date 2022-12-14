const { pick } = require('lodash');
const moment = require('moment');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { v4: uuid } = require('uuid');
const User = require('../models/user');

const API_BASE = process.env.VMEETING_API_BASE;

// JWT token을 리셋하려면 TOKEN_VERSION을 계속 올려준다.
// TODO: 근데 임시로 JWT를 리셋할 방법도 필요할 듯 한데. 탈퇴한 사용자 등...
const { DEFAULT_SITE_ID, JWT_TOKEN_VERSION } = process.env;

module.exports = data => {
  const user = pick(data, [
    'email',
    'id',
    'email_verified',
    'isAdmin',
    'name',
    'username',
    'background',
    'birthDate',
    'phoneNumber',
    'metamaskAccount'
  ]);

  return new Promise(async (resolve, reject) => {
    if (data instanceof User) {
      if (
        data.avatar instanceof mongoose.Types.ObjectId ||
        data.site instanceof mongoose.Types.ObjectId
      ) {
        const opts = [
          { path: 'avatar' },
          { path: 'site', select: ['site_id', 'site_name', 'use_2fa', 'use_download'] },
        ];
        data = await User.populate(data, opts);
      }
      if (data.passwordExpired && typeof(data.passwordExpired) !== 'number') {
        data.passwordExpired = null;
      }
      if (!data.passwordExpired || data.passwordExpired < moment().unix()) {
        data.pwdToken = uuid();
        await data.save();
      }
    }

    const { site_id, site_name, use_2fa, use_download } = data.site || {};
    // console.log('jwt:', data.site);
    const payload = {
      context: {
        user,
        group: 'vmeeting',
        tenant: site_id || DEFAULT_SITE_ID,
        siteName: site_name || DEFAULT_SITE_ID,
        use_2fa,
        use_download,
        tv: JWT_TOKEN_VERSION,
        pe: data.passwordExpired || User.passwordExpired(data.createdAt),
        pt: data.pwdToken
      },
      room: '*',
    };
    const options = {
      issuer: process.env.JWT_APP_ID,
      audience: 'vmeeting',
      subject: '*',
      expiresIn: '7d',
    };

    // add avatarUrl
    const { id, v } = data.avatar || {};
    if (id) {
      payload.context.user.avatar = `${API_BASE}/avatar/${id}?v=${v}`;
    } else if (data.profileImageUrl) {
      payload.context.user.avatar = data.profileImageUrl;
    }

    jwt.sign(payload, process.env.JWT_APP_SECRET, options, (err, token) => {
      if (err) {
        console.error('jwt sign is failed.', err);
        reject(err);
      }
      // console.log('jwt sign is done.', token);
      console.log('jwt sign is done.');
      resolve(token);
    });
  })
};
