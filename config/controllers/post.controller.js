const Post = require('../models/Post');

/**
 * @desc    Create a post
 * @route   POST /api/posts
 * @access  Private
 */
exports.createPost = async (req, res, next) => {
  try {
    const { title, content, tags, status } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const post = await Post.create({
      title,
      content,
      tags,
      status,
      author: req.user._id
    });

    res.status(201).json(post);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get posts (public & authenticated)
 * @route   GET /api/posts
 * @access  Public
 */
exports.getPosts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      tag,
      author,
      status
    } = req.query;

    const query = {
      deletedAt: null
    };

    // Public users can only see published posts
    if (!req.user) {
      query.status = 'published';
    }

    // Authenticated users
    if (req.user && status) {
      if (status === 'draft') {
        query.status = 'draft';
        query.author = req.user._id;
      } else {
        query.status = status;
      }
    }

    // Search by title or content
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by tag
    if (tag) {
      query.tags = tag;
    }

    // Filter by author
    if (author) {
      query.author = author;
    }

    const posts = await Post.find(query)
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json(posts);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single published post
 * @route   GET /api/posts/:slug
 * @access  Public
 */
exports.getPostBySlug = async (req, res, next) => {
  try {
    const post = await Post.findOne({
      slug: req.params.slug,
      status: 'published',
      deletedAt: null
    }).populate('author', 'name email');

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json(post);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update post
 * @route   PUT /api/posts/:id
 * @access  Private (Author only)
 */
exports.updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post || post.deletedAt) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    Object.assign(post, req.body);
    await post.save();

    res.json(post);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Soft delete post
 * @route   DELETE /api/posts/:id
 * @access  Private (Author only)
 */
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post || post.deletedAt) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    post.deletedAt = new Date();
    await post.save();

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
};
