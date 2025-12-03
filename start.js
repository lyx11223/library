#!/usr/bin/env node

/**
 * 图书馆管理系统启动脚本
 * 提供更好的错误处理和环境检测
 */

const fs = require('fs');
const path = require('path');

// 确保数据目录存在
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    console.log('📁 创建数据目录...');
    fs.mkdirSync(dataDir, { recursive: true });
}

// 检查环境变量
const PORT = process.env.PORT || 3005;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here';
const SESSION_SECRET = process.env.SESSION_SECRET || 'your-session-secret-here';

console.log('🚀 启动图书馆管理系统...');
console.log(`📡 端口: ${PORT}`);
console.log(`🔑 JWT密钥: ${JWT_SECRET ? '已配置' : '使用默认值'}`);
console.log(`🔒 会话密钥: ${SESSION_SECRET ? '已配置' : '使用默认值'}`);

// 检查必需文件
const packageJson = path.join(__dirname, 'package.json');
const serverJs = path.join(__dirname, 'server.js');
const databaseDir = path.join(__dirname, 'database');

if (!fs.existsSync(packageJson)) {
    console.error('❌ package.json 不存在');
    process.exit(1);
}

if (!fs.existsSync(serverJs)) {
    console.error('❌ server.js 不存在');
    process.exit(1);
}

if (!fs.existsSync(databaseDir)) {
    console.error('❌ database 目录不存在');
    process.exit(1);
}

console.log('✅ 环境检查完成');
console.log('🎯 启动服务器...');

// 设置环境变量并启动服务器
process.env.PORT = PORT;
process.env.JWT_SECRET = JWT_SECRET;
process.env.SESSION_SECRET = SESSION_SECRET;

// 启动主服务器
require('./server.js');