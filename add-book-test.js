#!/usr/bin/env node

/**
 * 添加图书测试脚本
 * 用于调试图书添加功能
 */

const http = require('http');

// 图书数据
const testData = {
    title: '测试图书从脚本',
    author: '测试作者',
    isbn: '978716XXXXXXX',
    category_id: 1,
    publisher: '测试出版社',
    publication_year: 2024,
    total_copies: 5,
    available_copies: 5,
    description: '这是一个测试图书，用于验证添加功能'
};

// 发送POST请求添加图书
const options = {
    hostname: 'localhost',
    port: 3006,
    path: '/api/books',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer YOUR_TOKEN_HERE' // 需要先登录获取token
    }
};

const req = http.request(options, (res) => {
    let data = '';

    req.on('response', (response) => {
        response.on('data', (chunk) => {
            data += chunk;
        });
    });

    req.on('end', () => {
        try {
            const result = JSON.parse(data);
            console.log('📝 添加图书响应:', result);

            if (result.error) {
                console.error('❌ 添加失败:', result.error);
            } else {
                console.log('✅ 添加成功:', result.book);
            }
        } catch (error) {
            console.error('解析响应失败:', error);
        }
    });

    req.on('error', (error) => {
        console.error('请求失败:', error);
    });

    // 发送图书数据
    req.write(JSON.stringify(testData));
    req.end();
});

console.log('🧪 测试脚本启动...');
console.log('📡 发送POST请求到 http://localhost:3006/api/books');
console.log('📝 图书数据:', JSON.stringify(testData, null, 2));
console.log('💡 提示:');
console.log('1. 确保服务器在端口3006运行');
console.log('2. 使用管理员账户登录');
console.log('3. 获取有效的JWT token');
console.log('4. 在Authorization头中添加token');
console.log('');
console.log('🚀 执行测试...');