const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const { protect, authorize } = require('../middleware/auth');

// @desc    获取所有文章（公开）
// @route   GET /api/posts
// @access  Public
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // 构建查询条件
    let query = { published: true };
    
    // 支持按分类查询
    if (req.query.category) {
      query.category = req.query.category;
    }
    
    // 支持按标签查询
    if (req.query.tag) {
      query.tags = req.query.tag;
    }
    
    // 支持搜索
    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { content: { $regex: req.query.search, $options: 'i' } },
      ];
    }
    
    // 查询文章
    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('title excerpt slug category tags featuredImage createdAt views likes');
    
    // 获取文章总数
    const total = await Post.countDocuments(query);
    
    res.json({
      success: true,
      count: posts.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: posts,
    });
  } catch (error) {
    console.error('获取文章列表失败:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误，获取文章列表失败' 
    });
  }
});

// @desc    获取单篇文章（公开）
// @route   GET /api/posts/:slug
// @access  Public
router.get('/:slug', async (req, res) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug });
    
    if (!post) {
      return res.status(404).json({ 
        success: false, 
        message: '文章不存在' 
      });
    }
    
    // 增加浏览次数
    post.views += 1;
    await post.save();
    
    res.json({
      success: true,
      data: post,
    });
  } catch (error) {
    console.error('获取文章失败:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误，获取文章失败' 
    });
  }
});

// @desc    创建文章
// @route   POST /api/posts
// @access  Private/Admin
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    // 设置作者为当前用户
    const postData = {
      ...req.body,
      author: req.user.username,
    };
    
    const post = new Post(postData);
    await post.save();
    
    res.status(201).json({
      success: true,
      message: '文章创建成功',
      data: post,
    });
  } catch (error) {
    console.error('创建文章失败:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false, 
        message: '文章标题已存在' 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      message: '服务器错误，创建文章失败' 
    });
  }
});

// @desc    更新文章
// @route   PUT /api/posts/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ 
        success: false, 
        message: '文章不存在' 
      });
    }
    
    // 更新文章
    Object.keys(req.body).forEach(key => {
      post[key] = req.body[key];
    });
    
    await post.save();
    
    res.json({
      success: true,
      message: '文章更新成功',
      data: post,
    });
  } catch (error) {
    console.error('更新文章失败:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误，更新文章失败' 
    });
  }
});

// @desc    删除文章
// @route   DELETE /api/posts/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ 
        success: false, 
        message: '文章不存在' 
      });
    }
    
    await post.deleteOne();
    
    res.json({
      success: true,
      message: '文章删除成功',
    });
  } catch (error) {
    console.error('删除文章失败:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误，删除文章失败' 
    });
  }
});

module.exports = router;