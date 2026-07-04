# 🚀 Quick Start: Run Your NestJS CRUD App

## ✅ Prerequisites Check
Your project has:
- ✔️ Dependencies installed (`node_modules/`)
- ✔️ Database configured (`.env` file with PostgreSQL)
- ✔️ Prisma migrations ready (`prisma/migrations/`)
- ✔️ Code compiled (`dist/` folder)

**Database Connection:**
```
Host: localhost
Port: 5432
Username: postgres
Database: nestjs_db
```

---

## 🏃 Running the Application

### Option 1: Development Mode (Auto-reload on code changes)
```bash
npm run start:dev
```
✅ Use this while learning - code changes auto-reload

### Option 2: Regular Mode
```bash
npm run start
```

### Expected Output:
```
[Nest] 12345  - 01/15/2024, 10:30:00 AM     LOG [NestFactory] Starting Nest application...
[Nest] 12345  - 01/15/2024, 10:30:00 AM     LOG [InstanceLoader] AppModule dependencies initialized +15ms
[Nest] 12345  - 01/15/2024, 10:30:00 AM     LOG [InstanceLoader] PrismaModule dependencies initialized +30ms
[Nest] 12345  - 01/15/2024, 10:30:00 AM     LOG [InstanceLoader] UsersModule dependencies initialized +5ms
✅ Database connected successfully
[Nest] 12345  - 01/15/2024, 10:30:00 AM     LOG [NestApplication] Nest application successfully started
✅ Server running on: http://localhost:3000
```

If you see "✅ Database connected successfully" - **Everything is working!** ✨

---

## 🧪 Testing the CRUD Operations

### 1. **CREATE** - Add a New User

**Using Postman:**
```
POST http://localhost:3000/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com"
}
```

**Using cURL (Command Line):**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com"}'
```

**Expected Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

---

### 2. **READ ALL** - Get All Users

**Using Postman:**
```
GET http://localhost:3000/users
```

**Using cURL:**
```bash
curl http://localhost:3000/users
```

**Expected Response:**
```json
[
  {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2024-01-15T10:30:00.000Z"
  },
  {
    "id": 2,
    "name": "Jane Smith",
    "email": "jane@example.com",
    "createdAt": "2024-01-15T10:31:00.000Z"
  }
]
```

---

### 3. **READ ONE** - Get Specific User

**Using Postman:**
```
GET http://localhost:3000/users/1
```

**Using cURL:**
```bash
curl http://localhost:3000/users/1
```

**Expected Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

**If user doesn't exist:**
```json
{
  "message": "User with id 999 not found",
  "error": "Not Found",
  "statusCode": 404
}
```

---

### 4. **UPDATE** - Modify a User

**Using Postman:**
```
PUT http://localhost:3000/users/1
Content-Type: application/json

{
  "name": "John Updated",
  "email": "john.new@example.com"
}
```

**Using cURL:**
```bash
curl -X PUT http://localhost:3000/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"John Updated","email":"john.new@example.com"}'
```

**Expected Response:**
```json
{
  "id": 1,
  "name": "John Updated",
  "email": "john.new@example.com",
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

**Partial Update (only name):**
```json
{
  "name": "John Smith"
}
```

---

### 5. **DELETE** - Remove a User

**Using Postman:**
```
DELETE http://localhost:3000/users/1
```

**Using cURL:**
```bash
curl -X DELETE http://localhost:3000/users/1
```

**Expected Response:**
```json
{
  "id": 1,
  "name": "John Updated",
  "email": "john.new@example.com",
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

After deletion, trying to GET the user returns 404.

---

## ❌ Common Error Scenarios

### Error: "Email already in use"
```json
{
  "message": "Email already in use",
  "error": "Bad Request",
  "statusCode": 400
}
```
**Cause:** You used an email that already exists in database
**Solution:** Use a different email or delete the existing user first

---

### Error: "User with id X not found"
```json
{
  "message": "User with id 999 not found",
  "error": "Not Found",
  "statusCode": 404
}
```
**Cause:** User ID doesn't exist
**Solution:** Use a valid user ID (use GET /users to see all users)

---

### Error: Database Connection Failed
```
❌ Failed to connect to database
```
**Cause:** PostgreSQL not running or wrong credentials
**Solutions:**
1. Make sure PostgreSQL is running on localhost:5432
2. Check `.env` file DATABASE_URL is correct
3. Verify database exists: `nestjs_db`
4. Verify PostgreSQL user/password is correct

---

## 🔄 Test Workflow Example

```
1. POST /users
   └─→ Create: John (john@example.com)
   └─→ Response: { id: 1, ... }

2. GET /users
   └─→ See all users
   └─→ Response: [{ id: 1, ... }]

3. GET /users/1
   └─→ Get John
   └─→ Response: { id: 1, ... }

4. PUT /users/1
   └─→ Update John's name to "Johnny"
   └─→ Response: { id: 1, name: "Johnny", ... }

5. DELETE /users/1
   └─→ Delete John
   └─→ Response: { id: 1, name: "Johnny", ... }

6. GET /users/1
   └─→ Try to get John again
   └─→ Response: 404 Not Found ✓
```

---

## 📊 Database Verification

### View data in PostgreSQL directly

```bash
# Connect to PostgreSQL
psql -U postgres -d nestjs_db

# Inside psql:
SELECT * FROM "User";
```

Or use **Prisma Studio** (Visual UI for database):
```bash
npx prisma studio
```
This opens a web interface at `http://localhost:5555` where you can view/edit data visually.

---

## 🎓 Learning Exercises

Try these to deepen your understanding:

### Exercise 1: Validation
- Try creating a user with invalid email → See error
- Try creating with name length 1 → See validation error
- Try creating with empty name → See error

### Exercise 2: Unique Email Constraint
- Create user with email: test@example.com
- Try creating another user with same email → See "Email already in use"

### Exercise 3: Partial Update
- Create user
- Update only the name (don't send email) → See that email stays same
- Update only email (don't send name) → See that name stays same

### Exercise 4: Database State
- Create 3 users
- Run GET /users → See all 3
- Delete one
- Run GET /users → See only 2
- Check PostgreSQL directly with `psql`

---

## 🐛 Debugging Tips

### See detailed logs
Add logs in your service to understand flow:

```typescript
this.logger.log('Creating user with email: ' + email);
// ... operation ...
this.logger.log('User created with ID: ' + user.id);
```

### Check database queries
```bash
# Enable Prisma logging
set DEBUG=prisma:* && npm run start:dev
```

### Watch TypeScript compilation errors
```bash
npm run build
```

---

## ✨ You're Ready!

Now you understand:
- ✅ How CRUD operations work
- ✅ How Controller receives requests
- ✅ How Service processes data
- ✅ How Prisma talks to PostgreSQL
- ✅ How to test everything

**Next Step:** Read `LEARNING_GUIDE.md` to understand each component in detail!

Happy coding! 🎉
