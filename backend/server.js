require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path'); // 需要添加这个模块

const app = express();

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 连接本地MongoDB
console.log('正在连接本地MongoDB...');
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/myblog')
  .then(() => {
    console.log('✅ MongoDB连接成功！');
    console.log(`📊 数据库: ${mongoose.connection.name}`);
    initSampleData();
  })
  .catch(err => {
    console.error('❌ MongoDB连接失败:', err.message);
  });

// 博客文章模型
const postSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true },
  author: { type: String, default: '管理员' },
  category: { type: String, default: '未分类' },
  tags: [String],
  views: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
}, { timestamps: true });

const Post = mongoose.model('Post', postSchema);

// 初始化示例数据
async function initSampleData() {
  try {
    const count = await Post.countDocuments();
    if (count === 0) {
      const samplePosts = [
        { title: '欢迎来到我的博客', content: '这是我的第一篇博客文章...', author: '管理员', category: '技术', tags: ['Node.js', 'MongoDB'] },
        { title: '如何学习编程', content: '学习编程需要持之以恒的练习...', author: '管理员', category: '技术', tags: ['编程', '学习'] },
        { title: '今日读书笔记', content: '今天读完了《JavaScript高级程序设计》...', author: '管理员', category: '读书', tags: ['JavaScript', '读书'] },
      ];
      await Post.insertMany(samplePosts);
      console.log(`✅ 已创建 ${samplePosts.length} 篇示例文章`);
    }
  } catch (error) {
    console.error('初始化数据失败:', error.message);
  }
}

// ================== 重要：静态文件服务配置 ==================
// 配置多个静态文件路径，确保前端可以访问
app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/static', express.static(path.join(__dirname, '../frontend')));
app.use('/assets', express.static(path.join(__dirname, '../frontend')));

// 提供直接访问前端页面的路由
app.get('/view', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.get('/blog-view', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// 主页 - 显示API文档和前端链接
app.get('/', async (req, res) => {
  const postCount = await Post.countDocuments().catch(() => 0);
  const mongoStatus = mongoose.connection.readyState === 1 ? '✅ 已连接' : '❌ 未连接';
  
  res.send(`
  <!DOCTYPE html>
  <html>
  <head>
    <title>博客系统管理后台</title>
    <style>
      body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; background: #f5f5f5; }
      .container { max-width: 1000px; margin: 0 auto; }
      header { background: #4CAF50; color: white; padding: 20px; border-radius: 10px 10px 0 0; }
      .dashboard { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; margin: 20px 0; }
      .card { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
      h1 { margin: 0; }
      h2 { color: #333; margin-top: 0; border-bottom: 2px solid #4CAF50; padding-bottom: 10px; }
      .btn { display: inline-block; padding: 10px 20px; background: #4CAF50; color: white; text-decoration: none; border-radius: 5px; margin: 5px; }
      .btn:hover { background: #45a049; }
      .status { padding: 5px 10px; border-radius: 3px; font-weight: bold; }
      .connected { background: #d4edda; color: #155724; }
      .disconnected { background: #f8d7da; color: #721c24; }
      .links { margin: 20px 0; }
      .api-list { list-style: none; padding: 0; }
      .api-list li { background: #f9f9f9; padding: 10px; margin: 5px 0; border-left: 4px solid #4CAF50; }
      code { background: #eee; padding: 2px 5px; border-radius: 3px; }
    </style>
  </head>
  <body>
    <div class="container">
      <header>
        <h1>📝 个人博客系统管理后台</h1>
        <p>Node.js + Express + MongoDB 全栈项目</p>
      </header>
      
      <div class="dashboard">
        <div class="card">
          <h2>系统状态</h2>
          <p>MongoDB状态: <span class="status ${mongoStatus.includes('✅') ? 'connected' : 'disconnected'}">${mongoStatus}</span></p>
          <p>数据库: <strong>myblog</strong></p>
          <p>文章总数: <strong>${postCount}</strong> 篇</p>
          <p>服务器时间: ${new Date().toLocaleString('zh-CN')}</p>
          <p>服务器地址: localhost:5000</p>
        </div>
        
        <div class="card">
          <h2>快速访问</h2>
          <div class="links">
            <a href="/view" class="btn">🚀 打开博客前端</a>
            <a href="/api/posts" class="btn">📄 查看文章列表(JSON)</a>
            <a href="/api/health" class="btn">💓 健康检查</a>
            <a href="/static/index.html" class="btn">🌐 静态文件访问</a>
          </div>
        </div>
      </div>
      
      <div class="card">
        <h2>前端访问方式</h2>
        <p>以下链接都可以访问博客前端页面：</p>
        <ul>
          <li><a href="/view">/view</a> - 推荐使用这个</li>
          <li><a href="/blog-view">/blog-view</a></li>
          <li><a href="/static/index.html">/static/index.html</a></li>
          <li><a href="/index.html">/index.html</a></li>
        </ul>
        <p><strong>注意：</strong>不要访问 <code>/frontend/index.html</code>，这是错误路径</p>
      </div>
      
      <div class="card">
        <h2>API端点</h2>
        <ul class="api-list">
          <li><code>GET /api/posts</code> - 获取所有文章</li>
          <li><code>GET /api/posts/:id</code> - 获取单篇文章</li>
          <li><code>POST /api/posts</code> - 创建新文章</li>
          <li><code>PUT /api/posts/:id</code> - 更新文章</li>
          <li><code>DELETE /api/posts/:id</code> - 删除文章</li>
          <li><code>GET /api/health</code> - 健康检查</li>
        </ul>
      </div>
      
      <div class="card">
        <h2>测试工具</h2>
        <p>使用以下工具测试API：</p>
        <ul>
          <li>浏览器地址栏直接访问API端点</li>
          <li>使用Postman或Thunder Client</li>
          <li>使用curl命令：<code>curl http://localhost:5000/api/posts</code></li>
        </ul>
      </div>
    </div>
  </body>
  </html>
  `);
});

// API路由
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    database: mongoose.connection.name,
    uptime: process.uptime()
  });
});

app.get('/api/posts', async (req, res) => {
  try {
    const posts = await Post.find({}).sort({ createdAt: -1 }).limit(20);
    const count = await Post.countDocuments();
    res.json({ success: true, data: posts, count: posts.length, total: count });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取文章失败', error: error.message });
  }
});

app.post('/api/posts', async (req, res) => {
  try {
    const post = new Post(req.body);
    await post.save();
    res.status(201).json({ success: true, message: '文章创建成功', data: post });
  } catch (error) {
    res.status(400).json({ success: false, message: '创建文章失败', error: error.message });
  }
});

// 启动服务器
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 服务器启动成功！`);
  console.log(`🌐 管理后台: http://localhost:${PORT}`);
  console.log(`📝 博客前端: http://localhost:${PORT}/view`);
  console.log(`📝 备选地址: http://localhost:${PORT}/blog-view`);
  console.log(`📊 API文档: http://localhost:${PORT}`);
  console.log(`💾 数据库: ${mongoose.connection.name || '等待连接...'}`);
});