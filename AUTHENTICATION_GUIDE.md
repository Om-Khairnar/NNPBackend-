# 🔐 Authentication & JWT Guide

## What We Built

Complete **JWT (JSON Web Token) Authentication** system with:
- ✅ User registration with password hashing
- ✅ User login with token generation
- ✅ Protected routes with JWT guards
- ✅ Bcrypt password encryption
- ✅ Token validation & user extraction

---

## 📁 Authentication Files Structure

```
src/auth/
├── auth.module.ts           ← Auth module (imports JWT, Passport)
├── auth.controller.ts       ← Auth endpoints (register, login)
├── auth.service.ts          ← Business logic (registration, login, validation)
├── strategies/
│   └── jwt.strategy.ts      ← JWT token strategy (extracts user from token)
├── guards/
│   └── jwt-auth.guard.ts    ← Guard to protect routes
└── dto/
    ├── register.dto.ts      ← Validation for registration
    └── login.dto.ts         ← Validation for login
```

---

## 🚀 How It Works

### **1. Registration Flow**

```
User sends: POST /auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123"
}
    ↓
✅ Check email doesn't exist
    ↓
✅ Hash password with bcrypt (10 rounds)
    ↓
✅ Create user in database
    ↓
✅ Generate JWT token
    ↓
Return: 
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### **2. Login Flow**

```
User sends: POST /auth/login
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
    ↓
✅ Find user by email
    ↓
✅ Compare provided password with hashed password (bcrypt)
    ↓
✅ If match: Generate JWT token
    ↓
Return:
{
  "id": 1,
  "email": "john@example.com",
  "name": "John Doe",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### **3. Protected Route Access**

```
User sends: GET /users
Header: Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
    ↓
JWT Guard intercepts request
    ↓
✅ Extract token from header
    ↓
✅ Verify token signature (using JWT_SECRET)
    ↓
✅ Validate token not expired
    ↓
✅ Extract user ID from token payload
    ↓
✅ Load user from database
    ↓
Request continues to controller with user attached
    ↓
Return user data
```

---

## 🔑 Key Components Explained

### **Auth Service (`auth.service.ts`)**

```typescript
// Registration with password hashing
async register(registerDto: RegisterDto) {
  // 1. Check email not in use
  // 2. Hash password: bcrypt.hash(password, 10)
  // 3. Save user to database
  // 4. Generate token: this.jwtService.sign(payload)
  // 5. Return user + token
}

// Login with password verification
async login(loginDto: LoginDto) {
  // 1. Find user by email
  // 2. Compare passwords: bcrypt.compare(inputPassword, hashedPassword)
  // 3. If valid: Generate token
  // 4. Return user + token
}
```

**Why bcrypt?**
- One-way hashing (cannot decrypt)
- Built-in salt rounds (10 = strong)
- Resistant to brute-force attacks

**Why JWT?**
- Stateless (no server session storage needed)
- Self-contained (user info embedded in token)
- Perfect for APIs and microservices

### **JWT Strategy (`jwt.strategy.ts`)**

```typescript
// Extracts token from Authorization header
// Format: "Bearer <token>"
jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken()

// Validates token signature
secretOrKey: process.env.JWT_SECRET

// Rejects expired tokens
ignoreExpiration: false

// Calls AuthService.validateUser(userId)
validate(payload): User
```

### **JWT Auth Guard (`jwt-auth.guard.ts`)**

```typescript
// Protects routes from unauthorized access
@UseGuards(JwtAuthGuard)
@Get('/users')
findAll() { ... }

// Without valid token in Authorization header:
// Returns: 401 Unauthorized
```

---

## 📝 API Endpoints

### **Authentication Endpoints**

#### `POST /auth/register`
Register new user

**Request:**
```json
{
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "password": "MySecurePassword123"
}
```

**Response (201):**
```json
{
  "id": 2,
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjIsImVtYWlsIjoiYWxpY2VAZXhhbXBsZS5jb20iLCJpYXQiOjE3MjAwMDAwMDAsImV4cCI6MTcyMDA4NjQwMH0.aBcDeFgHiJkLmNoPqRsTuVwXyZ"
}
```

---

#### `POST /auth/login`
Login existing user

**Request:**
```json
{
  "email": "alice@example.com",
  "password": "MySecurePassword123"
}
```

**Response (200):**
```json
{
  "id": 2,
  "email": "alice@example.com",
  "name": "Alice Johnson",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error (401):**
```json
{
  "statusCode": 401,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

---

#### `GET /users` (Protected)
Get all users - **REQUIRES TOKEN**

**Request Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200):**
```json
[
  {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2026-07-04T10:30:00.000Z"
  }
]
```

**Error without token (401):**
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

---

#### `GET /users/:id` (Protected)
Get single user

#### `PUT /users/:id` (Protected)
Update user

#### `DELETE /users/:id` (Protected)
Delete user

---

## 🧪 Testing with Postman

### **Step 1: Register User**
```
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com",
  "password": "Test123456"
}
```

Save the `token` from response.

### **Step 2: Use Token to Access Protected Routes**
```
GET http://localhost:3000/users
Authorization: Bearer <paste-token-here>
```

### **Step 3: Login User**
```
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "Test123456"
}
```

Gets new token (useful for testing token refresh in real apps).

---

## 🔒 Security Features Implemented

✅ **Password Hashing**
- Bcrypt with 10 salt rounds
- Passwords never stored in plain text
- Comparison is time-constant (prevents timing attacks)

✅ **JWT Token**
- Expires in 24 hours (configurable)
- Signed with secret key (tampering detectable)
- Contains user ID and email (but not password)

✅ **Route Protection**
- @UseGuards(JwtAuthGuard) prevents unauthorized access
- Invalid/expired tokens rejected automatically
- Missing Authorization header → 401 Unauthorized

✅ **Input Validation**
- @IsEmail() validates email format
- @MinLength() enforces minimum password length
- @MaxLength() prevents buffer overflow

---

## 🚨 Common Errors & Solutions

### **"Invalid credentials"**
- Wrong email or password
- Check user exists: try login with correct credentials
- Or register new user

### **"Email already registered"**
- User with that email exists
- Use different email or login instead

### **"Unauthorized" (401)**
- Token missing in Authorization header
- Token expired (regenerate by logging in)
- Wrong format: use `Bearer <token>` not just `<token>`

### **"Cannot find module '@nestjs/jwt'"**
- Run: `npm install`
- Check all packages installed correctly

---

## 💡 Interview Questions You Can Now Answer

1. **"Explain how JWT authentication works"**
   - User registers → password hashed → token generated
   - User logs in → password verified → token returned
   - User accesses route → token verified → request allowed

2. **"Why hash passwords instead of storing plain text?"**
   - If database leaked, passwords still protected
   - Even with bcrypt, cracking takes years per password
   - No way to "unhash" a bcrypt password

3. **"What's in a JWT token?"**
   - Header (algorithm, type)
   - Payload (user ID, email, expiration)
   - Signature (encrypted with secret key)

4. **"How do you prevent token theft?"**
   - Use HTTPS (encrypt in transit)
   - Short expiration (24h)
   - Refresh tokens (for long-lived sessions)
   - HttpOnly cookies (instead of localStorage)

5. **"What's the difference between Authentication and Authorization?"**
   - **Authentication**: Verifying who you are (JWT login)
   - **Authorization**: Checking what you can do (roles/permissions)

---

## 🎓 Next Steps for Interview Preparation

### **Add Role-Based Access Control (RBAC)**
```typescript
// Add role to User entity
@Column({ type: 'enum', enum: ['user', 'admin'] })
role: 'user' | 'admin';

// Create @Roles('admin') decorator
@Roles('admin')
@Delete('/users/:id')
deleteUser() { ... }
```

### **Add Refresh Tokens**
```typescript
// Generate two tokens:
// 1. Access token (15 min expiry) - for API requests
// 2. Refresh token (7 days) - to get new access token
POST /auth/refresh
Authorization: Bearer <refresh-token>
```

### **Add Token Blacklist (Logout)**
```typescript
POST /auth/logout
// Add token to blacklist
// Future requests with this token rejected
```

### **Add Email Verification**
```typescript
POST /auth/register
// Send verification email with link
// User clicks link → account activated
```

---

## 📊 Current Implementation Summary

| Feature | Status | Production Ready |
|---------|--------|------------------|
| User Registration | ✅ Complete | Yes |
| Password Hashing | ✅ Complete | Yes |
| JWT Login | ✅ Complete | Yes |
| Route Protection | ✅ Complete | Yes |
| Token Validation | ✅ Complete | Yes |
| Role-Based Access | ❌ Not Yet | No |
| Email Verification | ❌ Not Yet | No |
| Refresh Tokens | ❌ Not Yet | No |
| Logout/Blacklist | ❌ Not Yet | No |

---

## 🏃 Quick Start

1. **Start the app:**
   ```bash
   npm run start:dev
   ```

2. **Register a user:**
   ```bash
   curl -X POST http://localhost:3000/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Alice","email":"alice@test.com","password":"Test123"}'
   ```

3. **Save the token**
   ```
   Copy the "token" from response
   ```

4. **Access protected routes:**
   ```bash
   curl http://localhost:3000/users \
     -H "Authorization: Bearer <your-token-here>"
   ```

---

**🎉 You now have production-ready authentication!**
This is a core feature that impresses in interviews. Consider adding role-based access next!
