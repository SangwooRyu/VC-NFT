const router = require('express').Router();

// function isLoggedIn(req, res, next) {
//   if (req.isAuthenticated()) {
//     next()
//   } else {
//     res.redirect('/login')
//   }
// }

module.exports = passport => {
  router.use('/', require('./api')(passport));
  router.use('/attentions', require('./attentions'));
  router.use('/avatar', require('./avatar'));
  router.use('/backgrounds', require('./backgrounds'));
  router.use('/complete', require('./sso')(passport));
  router.use('/conferences', require('./conferences'));
  router.use('/participants', require('./participants'));
  router.use('/partners', require('./partners'));
  router.use('/plog', require('./participant_log'));
  router.use('/posts', require('./posts'));
  router.use('/recordings', require('./recordings'));
  router.use('/sites', require('./sites'));
  router.use('/users', require('./users'));
  router.use('/settings', require('./settings'));
  router.use('/uploads', require('./uploads'));
  router.use('/2fa', require('./2fa'));
  router.use('/nfts', require('./nft'));
  return router;
};
