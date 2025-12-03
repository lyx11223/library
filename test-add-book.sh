#!/bin/bash

echo "🧪 测试添加图书功能"
echo ""
echo "📝 发送请求到 http://localhost:3006/api/books"
echo ""

# 使用curl发送添加图书请求
RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "测试图书API",
    "author": "测试作者",
    "isbn": "978716XXXXXXX",
    "category_id": 1,
    "publisher": "测试出版社",
    "publication_year": 2024,
    "total_copies": 5,
    "available_copies": 5,
    "description": "这是一个测试图书，用于验证添加功能"
  }' \
  http://localhost:3006/api/books)

echo ""
echo "📊 服务器响应:"
echo "$RESPONSE" | jq .
echo ""

if echo "$RESPONSE" | jq -e '.error' | grep -q null; then
    echo "❌ 添加失败"
    echo ""
else
    echo "✅ 添加成功"
fi

echo ""
echo "💡 提示："
echo "1. 确保已先登录管理员账户"
echo "2. 如果是数据验证错误，检查发送的数据格式"
echo "3. 如果是401错误，可能是需要管理员权限"
echo ""