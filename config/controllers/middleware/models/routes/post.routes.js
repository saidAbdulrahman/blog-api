const express = require('express');
const {
  createPost,
  getPosts,
  getPostBySlug,
  updatePost,
  deletePost
} = require('../controllers/post.controller');

const auth = require('../middleware/auth.middleware');
const optionalAuth = require('../middleware/optionalAuth.middleware');

const router = express.Router();

router.get('/', optionalAuth, getPosts);
router.get('/:slug', getPostBySlug);

router.post('/', auth, createPost);
router.put('/:id', auth, updatePost);
router.delete('/:id', auth, deletePost);

module.exports = router;
