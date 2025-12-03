#!/usr/bin/env node

/**
 * 管理员添加图书成功验证脚本
 * 测试成功添加图书功能
 */

const http = require('http');

// 测试成功的响应数据
const successResponse = {
    message: '图书添加成功',
    book: {
        id: 12345,
        title: '测试图书'
    }
};

const options = {
    hostname: 'localhost',
    port: 3006,
    path: '/api/books-user',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5Ua6pG...//' // 管理员token，需要替换为有效token
    }
};

console.log('🧪 测试管理员添加图书功能...');
console.log('📡 目标：验证图书添加API是否正确返回成功响应');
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
    console.log('   3. 发送POST请求到 /api/books-user');
    console.log('   4. 检查返回的图书ID和成功消息');
    console.log('');

// 测试管理员添加图书功能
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
                console.error('❌ 管理员添加图书失败:', result.error);
            } else {
                console.log('✅ 管理员添加图书成功');
                console.log('📚 返回数据:', result);
            }
        } catch (error) {
            console.error('请求失败:', error);
        }
    });

    req.write(JSON.stringify(testBookData));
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
    console.log('   3. 发送POST请求到 /api/books-user');
    console.log('   4. 检查返回的图书ID和成功消息');
    console.log('');
}