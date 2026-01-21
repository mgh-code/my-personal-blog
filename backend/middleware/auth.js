const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 验证JWT Token的中间件
const protect = async (req, res, next) => {
  let token;
  
  // 从请求头中获取token
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // 提取token
      token = req.headers.authorization.split(' ')[1];
      
      // 验证token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // 获取用户信息（不包含密码）
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return res.status(401).json({ 
          success: false, 
          message: '用户不存在' 
        });
      }
      
      next();
    } catch (error) {
      console.error('Token验证失败:', error);
      return res.status(401).json({ 
        success: false, 
        message: '未授权，Token无效' 
      });
    }
  }
  
  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: '未授权，请提供Token' 
    });
  }
};

// 检查用户角色的中间件
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: '用户未认证' 
      });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `角色 ${req.user.role} 无权访问此资源` 
      });
    }
    
    next();
  };
};

module.exports = { protect, authorize };