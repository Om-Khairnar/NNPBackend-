# 🧪 Authentication Testing Guide

**Quick commands to test the authentication system with curl or Postman**

---

## 🚀 Prerequisites

1. Start the application:
   ```bash
   npm run start:dev
   ```

2. Verify it's running:
   ```
   Server should log: "Listening on port 3000"
   ```

---

## 📝 Test Cases

### **Test 1: Register a New User**

#### Using curl:
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "password": "SecurePass123"
  }'
```

#### Response (201 Created):
```json
{
  "id": 1,
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsImVtYWlsIjoiYWxpY2VAZXhhbXBsZS5jb20iLCJpYXQiOjE3MjAwMDAwMDAsImV4cCI6MTcyMDA4NjQwMH0..."
}
```

**✅ PASS:** You get a token
**❌ FAIL:** You get error "Email already registered"

---

### **Test 2: Try Registering Duplicate Email**

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bob Smith",
    "email": "alice@example.com",
    "password": "AnotherPass123"
  }'
```

#### Response (400 Bad Request):
```json
{
  "statusCode": 400,
  "message": "Email already registered",
  "error": "Bad Request"
}
```

**✅ PASS:** Duplicate email rejected
**❌ FAIL:** Duplicate email accepted

---

### **Test 3: Login with Correct Credentials**

**Save the token from Test 1 first!**

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "SecurePass123"
  }'
```

#### Response (200 OK):
```json
{
  "id": 1,
  "email": "alice@example.com",
  "name": "Alice Johnson",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**✅ PASS:** You get a token
**❌ FAIL:** You get "Invalid credentials"

---

### **Test 4: Login with Wrong Password**

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "WrongPassword123"
  }'
```

#### Response (401 Unauthorized):
```json
{
  "statusCode": 401,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

**✅ PASS:** Wrong password rejected
**❌ FAIL:** Wrong password accepted (security issue!)

---

### **Test 5: Access Protected Route WITH Token**

**Use the token from Test 1 or Test 3:**

```bash
curl http://localhost:3000/users \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

#### Response (200 OK):
```json
[
  {
    "id": 1,
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "createdAt": "2026-07-04T10:30:00.000Z"
  }
]
```

**✅ PASS:** You get user list
**❌ FAIL:** You get 401 Unauthorized

---

### **Test 6: Access Protected Route WITHOUT Token**

```bash
curl http://localhost:3000/users
```

#### Response (401 Unauthorized):
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

**✅ PASS:** Request rejected without token
**❌ FAIL:** Request accepted without token (security issue!)

---

### **Test 7: Access Protected Route with Invalid Token**

```bash
curl http://localhost:3000/users \
  -H "Authorization: Bearer invalid-token-12345"
```

#### Response (401 Unauthorized):
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

**✅ PASS:** Invalid token rejected
**❌ FAIL:** Invalid token accepted (security issue!)

---

### **Test 8: Validation - Missing Field**

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Charlie Brown",
    "email": "charlie@example.com"
  }'
```

#### Response (400 Bad Request):
```json
{
  "statusCode": 400,
  "message": [
    "password must be a string",
    "password should not be empty"
  ],
  "error": "Bad Request"
}
```

**✅ PASS:** Missing password field rejected
**❌ FAIL:** Missing password accepted (validation issue!)

---

### **Test 9: Validation - Invalid Email**

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dave Wilson",
    "email": "not-an-email",
    "password": "DavePass123"
  }'
```

#### Response (400 Bad Request):
```json
{
  "statusCode": 400,
  "message": [
    "email must be an email"
  ],
  "error": "Bad Request"
}
```

**✅ PASS:** Invalid email rejected
**❌ FAIL:** Invalid email accepted

---

### **Test 10: Validation - Short Password**

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Eve Moore",
    "email": "eve@example.com",
    "password": "123"
  }'
```

#### Response (400 Bad Request):
```json
{
  "statusCode": 400,
  "message": [
    "password must be longer than or equal to 6 characters"
  ],
  "error": "Bad Request"
}
```

**✅ PASS:** Short password rejected
**❌ FAIL:** Short password accepted

---

## 🧩 Using Postman (GUI Method)

### **Setup Postman Variables**
1. Create new environment called "NestJS Auth"
2. Add variables:
   ```
   base_url = http://localhost:3000
   token = (empty for now)
   ```

### **Request 1: Register**
- **Method:** POST
- **URL:** `{{base_url}}/auth/register`
- **Body (raw JSON):**
  ```json
  {
    "name": "Test User",
    "email": "test@example.com",
    "password": "Test123456"
  }
  ```
- **After receiving response:** Copy `token` value
- **Set variable:** Click on "Environments" → Enter token in `{{token}}`

### **Request 2: Get Users**
- **Method:** GET
- **URL:** `{{base_url}}/users`
- **Headers:** 
  - Key: `Authorization`
  - Value: `Bearer {{token}}`
- **Send:** You should get list of users

---

## ✅ Complete Test Checklist

- [ ] Test 1: Register new user → Get token ✅
- [ ] Test 2: Duplicate email rejected ✅
- [ ] Test 3: Login with correct password → Get token ✅
- [ ] Test 4: Login with wrong password rejected ✅
- [ ] Test 5: Protected route WITH token → Success ✅
- [ ] Test 6: Protected route WITHOUT token → 401 ✅
- [ ] Test 7: Protected route with invalid token → 401 ✅
- [ ] Test 8: Missing required field → Validation error ✅
- [ ] Test 9: Invalid email format → Validation error ✅
- [ ] Test 10: Short password → Validation error ✅

**If all ✅ pass:** Your authentication system is working perfectly!

---

## 🐛 Troubleshooting

### **"Cannot POST /auth/register"**
- Check app is running: `npm run start:dev`
- Check URL: http://localhost:3000 (not http://localhost:8000)
- Check auth.module is imported in app.module.ts

### **"Email already registered" on first registration**
- Check database: Delete old user or use different email
- Verify DB_NAME in .env is correct

### **"Unauthorized" on protected route**
- Missing Authorization header?
- Token expired? (24-hour expiry)
- Token format wrong? Must be: `Bearer <token>` not just `<token>`

### **Password not hashing?**
- Check bcrypt installed: `npm install bcrypt @types/bcrypt`
- Check auth.service.ts line: `await bcrypt.hash(password, 10)`

---

## 📊 Test Results Summary

```
Total Tests: 10
✅ Passed: ___ / 10
❌ Failed: ___ / 10
```

**Score Interpretation:**
- 10/10 ✅ Perfect! Production-ready authentication
- 8-9/10 ✅ Great! Minor issues to fix
- 6-7/10 ⚠️  Good! Focus on security tests (5-7)
- < 6/10 ❌ Issues found. Check troubleshooting section

---

## 🎓 What These Tests Verify

| Test | Verifies |
|------|----------|
| 1, 3 | Registration and login work |
| 2, 4, 9, 10 | Validation and error handling |
| 5 | Protected routes work with valid token |
| 6, 7 | Security - routes properly protected |
| 8 | Input validation catches missing fields |

