const router = require('express').Router();
const RouteFactory = require('./factory');
const controller = require('../controllers/users');
const { isAdmin, isAuth } = require('../permission');
const { cookieOptions } = require('../utils/constants');
const User = require('../models/user');

const jwt = require('./jwt');

router.get('/me', isAuth, (req, res, next) => {
  if (req.user) {
    res.cookie('remember_me', req.user.rememberMe || '', cookieOptions);
  }
  jwt(req.user).then(token => {
    res.status(200).json(token);
  }).catch(error => {
    res.status(403).json({ error });
  });
});

router.post('/metamask-account', isAuth, async (req, res, done) => {
  const account = req.body.account;
  console.log(req.body);
  if (!account) {
    return res.status(403).json({ error: 'invalid_params' });
  }
  try {
    const me = await User.findById(req.user.id);
    me.metamaskAccount = account;
    await me.save();

    const token = await jwt(me);
    return res.status(200).json({ success: true, token });
  } catch (error) {
    return res.status(200).json({ error });
  }
})

router.get('/get-metamask-account-by-email', async (req, res, done) => {
  const {
    email,
    ...rest
  } = req.query;

  try {
    const targetUser = await User.findOne({email: email});
    if(targetUser){
      const result = {};
      result.metamaskAccount = targetUser.metamaskAccount;
      return res.status(200).json(result);
    }
    else {
      return res.status(404).json({ error: 'No User' });
    }
  }
  catch (err){
    return res
        .status(500)
        .json({ error: 'internal_server_error', message: err.message || '' });
  }
})

router.get('/get-email-by-metamask-account', async (req, res, done) => {
  const {
    metamaskAccount,
    ...rest
  } = req.query;

  console.log(metamaskAccount);

  try {
    const targetUser = await User.findOne({metamaskAccount: metamaskAccount.toLowerCase()});
    if(targetUser){
      const result = {};
      result.email = targetUser.email;
      return res.status(200).json(result);
    }
    else {
      return res.status(404).json({ error: 'No User' });
    }
  }
  catch (err){
    return res
        .status(500)
        .json({ error: 'internal_server_error', message: err.message || '' });
  }
})


router.use('/', RouteFactory(controller, isAdmin));

router.delete('/withdraw/:id', async (req, res, next) => {
    if (req.user.id !== req.params.id && !req.user.isAdmin){
      return res.status(403).json({ error: 'permission denied'})
    }
    controller.api.update(req.params.id, { delete_yn: true, email_verified: false }, (err, doc) => {
      if (err){
        console.error('sites.delete:', err);
        return res
          .status(500)
          .json({error: 'internal_server_error', message: err.message || ''});
      }

      res.status(201).json(doc);
    });
});

module.exports = router;
