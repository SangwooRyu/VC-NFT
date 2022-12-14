const { each } = require('lodash');
const sharp = require('sharp');
const router = require('express').Router();
const { errInvalidParams, errNotFound } = require('../errors');
const NFT = require('../models/nft');
const User = require('../models/user');
const { isAuth } = require('../permission');
const getAuthorizationToken = require('../utils/getAuthorizationToken');

const API_BASE = process.env.VMEETING_API_BASE;

// get nft by id
router.get('/:id', async (req, res, next) => {
  try {
    if (!req.params.id) {
      console.log('Invalid params.');
      return res.status(400).json({ error: 'invalid_params' });
    }

    NFT.findById(req.params.id).exec((err, doc) => {
      if (err) {
        console.error('Internal server error.', err);
        res.status(500).json({ error: 'internal_server_error' });
      }
  
      if (!doc) {
        console.error('NFT not found.', req.params);
        return res.status(404).json({ error: 'not_found' });
      }
  
      res.contentType(doc.contentType);
      res.end(doc.image);
    });

    //res.status(200).json(doc);
  } catch(err) {
    console.error('Internal server error.', err);
    res.status(500).json({ error: 'internal_server_error' });
  }
});

// get nft for user
router.get('/', async (req, res, next) => {
  try {
    const { include_deleted, search, ...options } = req.query;
    const token = getAuthorizationToken(req);
    let query = { delete_yn: false };

    if (token === process.env.VMEETING_API_TOKEN) {
      // list all undeleted NFTs
    } else if (req.user) {
      query['$or'] = [{ isPublic: true }, { owner: req.user._id }];
    } else {
      query.isPublic = true;
    }

    if (search) {
      const isearch = new RegExp(search, 'i');
      if (query.$or) {
        query['$and'] = [
          { '$or': [{ contentType: isearch }, { filename: isearch }] },
          { '$or': query.$or }
        ];
        delete query.$or;
      } else {
        query['$or'] = [{ contentType: isearch }, { filename: isearch }];
      }
    }

    if (include_deleted) {
      delete query.delete_yn;
    }
    options.lean = true;
    options.select = '_id contentType username filename isPublic updatedAt';
    if (!options.sort) {
      options.sort = { updatedAt: -1 };
    } else if (!options.sort.updateAt) {
      options.sort.updatedAt = -1;
    }

    const docs = await NFT.paginate(query, options);
    res.status(200).json(docs);
  } catch (err) {
    console.error('Internal server error:', err);
    return res.status(500).json({ error: 'internal_server_error' });
  }
});

// add nft
router.post('/', isAuth, async (req, res, next) => {
  if (!req.files) {
    console.error('Invalid params:', req.files);
    return res.status(400).json({ error: 'invalid_params' });
  }

  const { data, mimetype, name } = req.files[Object.keys(req.files)[0]];
  
  console.log(data, name);
  console.log(req.body);

  try {
    // resize and convert to base64
    const info = await sharp(data, { failOnError: false }).metadata();
    const newDoc = {
      contentType: mimetype,
      image: data,
      filename: name,
      metadata: info,
      owner: req.user._id,
      nftname: req.body.nftname,
      username: req.user.username,
      delete_yn: false,
      isPublic: true,
    };

    console.info(`${name}: ${mimetype}, ${info.width}x${info.height}`)

    await NFT.create(newDoc);
  } catch (err) {
    console.error('ERROR:', err);
  }

  const query = {
    delete_yn: false,
    $or: [{ isPublic: true }, { owner: req.user._id }],
  };
  const docs = await NFT
    .find(query)
    .select('_id contentType username filename isPublic updatedAt')
    .sort({ updatedAt: 1 })
    .lean();
  // console.log('query:', query, docs);
  res.status(200).json(docs);
});

router.patch('/transfer/:id/', isAuth, async (req, res, next) => {
  if (!req.params.id) {
    console.error('Invalid params:');
    return res.status(400).json({ error: 'invalid_params' });
  }

  try {
    const newOwner = await User.findOne({email: req.body.newOwner});
    const updateDoc = {
      owner: newOwner._id,
      username: newOwner.username
    };
  
    const doc = await NFT.findByIdAndUpdate(req.params.id, updateDoc, { new: false });
    res.status(201).json(doc);
  }
  catch(e){
    return res.status(404).json({ error: 'No User' });
  }
});

// delete NFT, Do I have to support?
router.delete('/:id/', isAuth, async (req, res, next) => {
  if (!req.params.id) {
    console.error('Invalid params:');
    return res.status(400).json({ error: 'invalid_params' });
  }

  await NFT.findByIdAndUpdate(req.params.id, { delete_yn: true });
  res.sendStatus(204);
});

module.exports = router;
