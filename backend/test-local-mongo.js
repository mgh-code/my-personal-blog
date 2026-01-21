const mongoose = require("mongoose");

console.log("=== MongoDB 连接测试 ===");
console.log("Mongoose 版本:", mongoose.version);

// 连接到本地 MongoDB，不使用过时的选项
const connectDB = async () => {
  try {
    console.log("正在连接到: mongodb://localhost:27017/myblog");
    
    // 简化连接 - Mongoose 7+ 不需要 useNewUrlParser 等选项
    await mongoose.connect("mongodb://localhost:27017/myblog");
    
    console.log("✅ MongoDB 连接成功！");
    console.log("连接状态:", mongoose.connection.readyState === 1 ? "已连接" : "未连接");
    console.log("数据库名称:", mongoose.connection.name);
    console.log("主机:", mongoose.connection.host);
    console.log("端口:", mongoose.connection.port);
    
    // 测试创建文档
    const TestSchema = new mongoose.Schema({
      name: String,
      message: String,
      createdAt: { type: Date, default: Date.now }
    });
    
    const Test = mongoose.model("Test", TestSchema);
    
    // 插入测试数据
    const testDoc = new Test({ 
      name: "测试用户", 
      message: "这是一个测试文档" 
    });
    
    await testDoc.save();
    console.log("✅ 测试数据插入成功！文档ID:", testDoc._id);
    
    // 查询数据
    const count = await Test.countDocuments();
    console.log("✅ 当前文档数量:", count);
    
    // 清理测试数据
    await Test.deleteMany({});
    console.log("✅ 测试数据清理完成");
    
    // 显示集合
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log("📁 数据库中的集合:");
    collections.forEach(col => console.log("  -", col.name));
    
    await mongoose.connection.close();
    console.log("✅ 测试完成，连接已关闭");
    
  } catch (error) {
    console.error("❌ 连接失败:", error.message);
    console.error("完整错误:", error);
    
    // 提供详细解决方案
    if (error.message.includes("ENOTFOUND") || error.message.includes("ECONNREFUSED")) {
      console.log("\n💡 解决方案：");
      console.log("1. 确保 MongoDB 服务已启动");
      console.log("2. 按 Win+R，输入 services.msc");
      console.log("3. 找到 'MongoDB Server' 服务");
      console.log("4. 如果未运行，右键 -> 启动");
    } else if (error.message.includes("timed out")) {
      console.log("\n💡 连接超时：");
      console.log("尝试更改连接字符串: mongodb://127.0.0.1:27017/myblog");
    }
  }
};

// 运行测试
connectDB();