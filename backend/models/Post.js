const mongoose = require('mongoose');

// 简单的 slug 生成函数
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // 移除特殊字符
    .replace(/\s+/g, '-')     // 空格替换为短横线
    .replace(/-+/g, '-')      // 合并多个短横线
    .trim();
};

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, '文章标题不能为空'],
    trim: true,
    maxlength: [200, '标题不能超过200个字符'],
  },
  content: {
    type: String,
    required: [true, '文章内容不能为空'],
  },
  excerpt: {
    type: String,
    maxlength: 300,
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    index: true, // 为slug创建索引，提高查询性能
  },
  author: {
    type: String,
    default: '管理员',
  },
  category: {
    type: String,
    default: '未分类',
    enum: ['技术', '生活', '读书', '未分类'], // 可选分类
  },
  tags: [{
    type: String,
    trim: true,
  }],
  featuredImage: {
    type: String,
    default: '',
  },
  published: {
    type: Boolean,
    default: false, // 默认不发布，需要手动发布
  },
  views: {
    type: Number,
    default: 0,
  },
  likes: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true, // 自动添加 createdAt 和 updatedAt
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// 在保存前自动生成slug
postSchema.pre('save', function(next) {
  if (this.isModified('title') || !this.slug) {
    this.slug = generateSlug(this.title) + '-' + Date.now();
  }
  
  // 如果没有摘要，从内容中提取前150个字符
  if (!this.excerpt && this.content) {
    this.excerpt = this.content.substring(0, 150).replace(/<[^>]*>/g, '') + '...';
  }
  
  next();
});

// 虚拟字段：格式化日期
postSchema.virtual('formattedDate').get(function() {
  return new Date(this.createdAt).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
});

// 静态方法：根据slug查找文章
postSchema.statics.findBySlug = function(slug) {
  return this.findOne({ slug });
};

const Post = mongoose.model('Post', postSchema);

module.exports = Post;