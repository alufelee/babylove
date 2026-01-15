#!/bin/bash

# 测试后端API脚本

echo "=== 1. 测试健康检查 ==="
curl -s http://localhost:3000/api/health
echo -e "\n"

echo "=== 2. 测试管理员登录 ==="
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')
echo $LOGIN_RESPONSE

# 提取token
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
echo -e "\nToken: $TOKEN\n"

echo "=== 3. 测试添加宝宝 ==="
ADD_BABY_RESPONSE=$(curl -s -X POST http://localhost:3000/api/babies \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"测试宝宝","gender":"male","birthDate":"2024-06-15","dueDate":"2024-06-15"}')
echo $ADD_BABY_RESPONSE
echo -e "\n"

echo "=== 4. 测试获取宝宝列表 ==="
curl -s http://localhost:3000/api/babies \
  -H "Authorization: Bearer $TOKEN"
echo -e "\n"

echo "=== 5. 测试小程序API（获取家庭宝宝列表）==="
curl -s "http://localhost:3000/api/mp/babies?family_id=test_family"
echo -e "\n"

echo "=== 6. 测试小程序添加宝宝 ==="
curl -s -X POST http://localhost:3000/api/mp/babies \
  -H "Content-Type: application/json" \
  -d '{"family_id":"test_family","name":"小程序测试宝宝","gender":"female","birth_date":"2024-05-01","due_date":"2024-05-01"}'
echo -e "\n"

echo "=== 7. 再次获取小程序宝宝列表 ==="
curl -s "http://localhost:3000/api/mp/babies?family_id=test_family"
echo -e "\n"

echo "=== 测试完成 ==="
