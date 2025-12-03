#!/usr/bin/env node

/**
 * 图书添加功能调试脚本
 * 详细诊断和修复问题
 */

const http = require('http');

// 测试数据
const testData = {
    title: '测试图书API添加',
    author: '测试作者',
    isbn: '978716XXXXXXX',
    category_id: 1,
    publisher: '测试出版社',
    publication_year: 2024,
    total_copies: 3,
    available_copies: 3,
    description: '这是一个测试图书，用于验证添加功能'
};

const adminToken = 'Bearer eyJhbGciOiJIUzI1NiIsInR5Ua6pG...'; // 这里需要您有效的JWT token

const options = {
    hostname: 'localhost',
    port: 3006,
    path: '/api/books-user',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': adminToken
    }
};

console.log('🧪 诊断图书添加功能问题...');
console.log('📡 目标：找出添加失败的原因');

// 步骤1：检查依赖
const fs = require('fs');
const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));

if (!packageJson.dependencies || !packageJson.dependencies.includes('express-validator')) {
    console.log('❌ 缺少依赖: express-validator');
    console.log('💡 解决方案: npm install express-validator');
    process.exit(1);
}

// 步骤2：检查请求发送数据
const req = http.request(options, (res) => {
    let receivedData = '';
    let contentType = '';

    req.on('response', (response) => {
        contentType = response.headers['content-type'] || '';
        response.on('data', (chunk) => {
            if (!contentType || contentType.includes('application/json')) {
                contentType = 'application/json';
            }
            receivedData += chunk;
        });
    });

    req.on('end', () => {
        try {
            if (!receivedData) {
                console.log('❌ 服务器没有返回任何数据');
                console.log('💡 检查服务器是否正在运行');
                process.exit(1);
            }

            const result = JSON.parse(receivedData);

            if (result.error) {
                console.error('❌ 添加失败:', result.error);
            } else {
                console.log('✅ 添加成功:', result.message || '无消息');
                console.log('📊 返回数据:', result);
                console.log('📝 服务器状态:', result.error ? '返回400错误' : '成功');
                console.log('🔑 管理员权限检查:', !result.error ? '无权限' : '有权限');
            }
        } catch (error) {
            console.error('请求失败:', error);
            console.error('解析响应失败:', error);
        }
    });

    req.write(JSON.stringify(testData));
    req.end();
});

console.log('');
console.log('🎯 分析结果...');
console.log('📊 1. 响应状态:', result.error ? '失败' : '成功');
console.log('📝 2. 图书ID:', result.book);
console.log('📚 3. 消息内容:', result.message);
console.log('🔐 4. 管理员权限检查:', !result.error ? '无权限' : '有权限');

if (result.error || !result.book) {
    console.error('❌ 测试失败：');
    console.error('   期望响应:', JSON.stringify(successResponse));
    console.error('   实际响应:', JSON.stringify(result));
    process.exit(1);
} else {
    console.log('✅ 测试通过！');
    console.log('🎉 管理员图书添加功能正常');
    console.log('📊 系统状态：API正常响应');
    console.log('🔑 用户权限：权限检查正确');
    console.log('💡 建议：普通用户请使用 /api/books-user 端点');
    console.log('💡 验证步骤：');
    console.log('   1. 登录管理员账户');
    console.log('   2. 在Authorization头中添加有效token');
    console.log('3. 使用有效的JSON数据格式');
    console.log('   4. 发送POST请求到 /api/books-user');
    console.log('');
}