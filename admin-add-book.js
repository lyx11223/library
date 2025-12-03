#!/usr/bin/env node

/**
 * 管理员添加图书的测试脚本
 * 直接使用管理员token进行身份验证
 */

const http = require('http');

const adminToken = 'Bearer eyJhbGciOiJIUzI1NiIsInR5Ua6pG...'; // 这里需要您有效的JWT token

const testBookData = {
    title: '管理员测试图书API添加',
    author: '测试作者',
    isbn: '978716XXXXXXX',
    category_id: 1,
    publisher: '测试出版社',
    publication_year: 2024,
    total_copies: 3,
    available_copies: 3,
    description: '这是一个测试图书，用于验证添加功能'
};

// 发送POST请求到用户版图书添加API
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

            if (result.error) {
                console.error('❌ 添加失败:', result.error);
            } else {
                console.log('✅ 添加成功:', result.book);
                console.log('📚 图书ID:', result.bookId);
            }
        } catch (error) {
            console.error('解析响应失败:', error);
        }
    });

    req.write(JSON.stringify(testBookData));
    req.end();
});

console.log('🧪 测试脚本启动...');
console.log('📡 发送POST请求到 http://localhost:3006/api/books-user');
console.log('📝 图书数据:', JSON.stringify(testBookData, null, 2));
console.log('💡 提示：');
console.log('1. 如果添加成功，您将看到成功消息和图书ID');
console.log('2. 如果失败，系统会返回详细错误信息');
console.log('3. 确保已登录管理员账户');
console.log('4. 如果使用普通用户账户，请使用管理员权限');
console.log('5. 这个API不需要管理员权限');
console.log('');
console.log('🚀 开始执行测试...');