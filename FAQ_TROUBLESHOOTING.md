# ❓ FAQ & Troubleshooting Guide

## Getting Started Questions

### Q: Why do we need all these files?

A: **Separation of Concerns** - Each file has one job:

| File | Purpose | Analogy |
|------|---------|---------|
| Controller | Receive requests | Receptionist at hotel |
| Service | Process business logic | Hotel manager |
| Prisma | Talk to database | Database driver |
| DTO | Validate input | Security guard |
| Schema | Define database structure | Building blueprint |

This makes code:
- ✅ Easier to test
- ✅ Easier to maintain
- ✅ Easier to debug
- ✅ Reusable

---

### Q: What's the difference between Controller and Service?

A:
```typescript
// CONTROLLER - "What do I do with this request?"
@Post('/users')
create(@Body() dto) {
  return this.service.create(dto);  ← Delegates to service
}

// SERVICE - "How do I create a user?"
create(dto) {
  return this.prisma.user.create({  ← Actual work
    data: dto
  });
}
```

**Rule:** Controller keeps it simple, Service handles complexity.

---

### Q: Why validate in DTO instead of just in Service?

A:
```typescript
// ❌ WITHOUT DTO (bad)
@Post()
async create(body: any) {
  if (!body.name) throw Error('Name required');
  if (!body.email) throw Error('Email required');
  // ... more validation ...
}

// ✅ WITH DTO (good)
@Post()
async create(@Body() createUserDto: CreateUserDto) {
  // Validation already done! NestJS did it automatically
  // Now we just know data is valid
}
```

DTO validation happens automatically before Controller method is called.

---

## Architecture Questions

### Q: Why is Prisma useful?

A:
```typescript
// WITHOUT Prisma (raw SQL) - error-prone
const user = await db.query(
  "SELECT * FROM User WHERE id = $1",
  [id]
);

// WITH Prisma - type-safe
const user = await prisma.user.findUnique({
  where: { id },
  select: { id: true, name: true }
});
```

**Prisma benefits:**
- ✅ Type-safe (TypeScript knows all fields)
- ✅ Auto-completion (IDE helps you)
- ✅ SQL injection protection (automatic)
- ✅ Schema validation (can't break it)

---

### Q: What does `async` and `await` do?

A:
```typescript
// SYNCHRONOUS (blocks everything)
const result = slowDatabaseCall();
console.log(result);  // Waits for database before this runs

// ASYNCHRONOUS (doesn't block)
const result = await slowDatabaseCall();
console.log(result);  // Database happens in background

// Modern way (async/await)
async function getUser(id) {
  const user = await prisma.user.findUnique({ where: { id } });
  return user;
}
```

**Why?** Database calls are slow. `async/await` lets other requests run while waiting.

---

## Database Questions

### Q: What's the difference between `findUnique` and `findMany`?

A:
```typescript
// findUnique - Get ONE user by primary key
const user = await prisma.user.findUnique({
  where: { id: 5 }  ← ID is unique
});
// Returns: { id: 5, name: "John", ... } or null

// findMany - Get ALL or filtered users
const users = await prisma.user.findMany({
  where: { }        ← No filter, gets all
});
// Returns: [{ id: 1, ... }, { id: 2, ... }, ...]

// findMany with filter
const users = await prisma.user.findMany({
  where: { 
    email: { contains: "@gmail.com" }  ← Filter
  }
});
// Returns: Users that match filter
```

---

### Q: What does `select` do?

A:
```typescript
// WITHOUT select - returns everything
const user = await prisma.user.findUnique({
  where: { id: 1 }
});
// Returns: { id: 1, name: "John", email: "john@example.com", createdAt: ... }

// WITH select - only fields you want
const user = await prisma.user.findUnique({
  where: { id: 1 },
  select: {
    id: true,
    name: true
    // email NOT included
  }
});
// Returns: { id: 1, name: "John" }
```

**Benefits:**
- ✅ Smaller response (faster)
- ✅ Security (don't expose sensitive fields)
- ✅ Type-safe (only selected fields in response)

---

## Error Handling Questions

### Q: What are Prisma error codes?

A:
| Code | Meaning | Fix |
|------|---------|-----|
| P2002 | Unique constraint violation | Email/ID already exists |
| P2025 | Record not found | ID doesn't exist |
| P2003 | Foreign key violation | Related record missing |
| P2014 | Required relation violated | Can't delete parent record |

---

### Q: How to handle "Email already exists" error?

A:
```typescript
try {
  await prisma.user.create({
    data: { name, email }
  });
} catch (error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      // Email field is in error.meta.target
      throw new BadRequestException('Email already in use');
    }
  }
  throw new InternalServerErrorException('Database error');
}
```

---

### Q: What's the difference between throw and return?

A:
```typescript
// RETURN - Success case
return { id: 1, name: "John" };
// Client gets: Status 200, JSON data

// THROW - Error case
throw new BadRequestException('Invalid data');
// Client gets: Status 400, Error message

// THROW with custom message
throw new NotFoundException('User not found');
// Client gets: Status 404, Error message
```

---

## Testing Questions

### Q: How to test creating a user?

A:
```bash
# 1. Start the app
npm run start:dev

# 2. In another terminal, POST request
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com"}'

# 3. See response
{
  "id": 1,
  "name": "Alice",
  "email": "alice@example.com",
  "createdAt": "2024-01-15T10:30:00.000Z"
}

# 4. Verify in database
psql -U postgres -d nestjs_db
SELECT * FROM "User";
```

---

### Q: How to test duplicate email error?

A:
```bash
# First user - works
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com"}'

# Second user with same email - fails
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Bob","email":"alice@example.com"}'

# Response
{
  "message": "Email already in use",
  "error": "Bad Request",
  "statusCode": 400
}
```

---

### Q: How to check if database connection works?

A:
```typescript
// Add this to your controller temporarily
@Get('health')
async health() {
  try {
    await this.prisma.$queryRaw`SELECT 1`;
    return { database: 'connected' };
  } catch (error) {
    return { database: 'error', error: error.message };
  }
}

// Test it
curl http://localhost:3000/health
```

---

## Common Mistakes

### ❌ Mistake 1: Not validating input
```typescript
// BAD
@Post()
create(@Body() data: any) {
  return this.service.create(data);  ← No validation!
}

// GOOD
@Post()
create(@Body() createUserDto: CreateUserDto) {
  return this.service.create(createUserDto);  ← Validated!
}
```

---

### ❌ Mistake 2: Exposing sensitive data
```typescript
// BAD
async getUser(id: number) {
  return this.prisma.user.findUnique({
    where: { id }
    // Returns everything!
  });
}

// GOOD
async getUser(id: number) {
  return this.prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true
      // Password, internals, etc. NOT included
    }
  });
}
```

---

### ❌ Mistake 3: Not handling errors
```typescript
// BAD
async create(dto: CreateUserDto) {
  return this.prisma.user.create({
    data: dto
  });
  // If email duplicate, app crashes!
}

// GOOD
async create(dto: CreateUserDto) {
  try {
    return this.prisma.user.create({
      data: dto
    });
  } catch (error) {
    if (error.code === 'P2002') {
      throw new BadRequestException('Email already in use');
    }
    throw new InternalServerErrorException();
  }
}
```

---

### ❌ Mistake 4: Mixing logic in controller
```typescript
// BAD
@Post()
async create(@Body() dto) {
  // Validation logic here
  if (!dto.name) throw Error('...');
  
  // Database logic here
  const user = await this.prisma.user.create(...);
  
  // More logic here
  const token = generateToken(user);
  
  return token;
}

// GOOD
@Post()
async create(@Body() createUserDto: CreateUserDto) {
  return this.usersService.create(createUserDto);
  // Service handles all logic
}
```

---

## Performance Questions

### Q: How to make queries faster?

A:
```typescript
// SLOW - Gets all fields you don't need
findAll() {
  return this.prisma.user.findMany();
}

// FAST - Only needed fields
findAll() {
  return this.prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true
      // Excludes createdAt, etc.
    }
  });
}

// VERY FAST - With pagination
findAll(page: number = 1) {
  const pageSize = 10;
  return this.prisma.user.findMany({
    select: { id: true, name: true, email: true },
    skip: (page - 1) * pageSize,
    take: pageSize
  });
}
```

---

## Security Questions

### Q: How is SQL injection prevented?

A:
```typescript
// ❌ VULNERABLE (SQL injection)
const result = await db.query(
  `SELECT * FROM User WHERE id = ${id}`
);

// ✅ SAFE (Prisma handles it)
const result = await prisma.user.findUnique({
  where: { id }
});
```

Prisma automatically:
- Escapes values
- Separates code from data
- Prevents malicious SQL

---

### Q: Should I commit `.env` file?

A: **NO! NEVER!**

```bash
# .env contains passwords
DATABASE_URL="postgresql://user:PASSWORD@host:5432/db"

# If you commit it:
# ❌ Password is in GitHub (public!)
# ❌ Anyone can access database
# ❌ Security breach!

# Solution: Add to .gitignore
# .env
```

---

## Debugging Tips

### Tip 1: Add logs everywhere
```typescript
async create(dto: CreateUserDto) {
  console.log('1. Received:', dto);
  
  const user = await this.prisma.user.create({ data: dto });
  console.log('2. Created:', user);
  
  return user;
}
```

---

### Tip 2: Use Prisma Studio
```bash
npx prisma studio
# Opens visual database explorer at http://localhost:5555
```

---

### Tip 3: Check HTTP status codes
```
200 = OK (success)
201 = Created (resource made)
400 = Bad Request (validation error)
404 = Not Found (resource doesn't exist)
500 = Server Error (bug in code)
```

---

### Tip 4: Check browser DevTools
```
1. Open browser: http://localhost:3000
2. Press F12 (DevTools)
3. Go to Network tab
4. Make request
5. See request/response details
```

---

## Next Level Questions

### Q: How to add more fields to User?

A:
```typescript
// 1. Update schema
model User {
  id Int @id @default(autoincrement())
  name String
  email String @unique
  phone String?                // ← New field (optional)
  age Int?                      // ← New field (optional)
  createdAt DateTime @default(now())
}

// 2. Create migration
npx prisma migrate dev --name add_phone_and_age

// 3. Update DTO
export class CreateUserDto {
  name: string;
  email: string;
  phone?: string;              // ← New field
  age?: number;                // ← New field
}

// 4. No service/controller changes needed!
// Prisma automatically handles new fields
```

---

### Q: How to add relationships (User has Posts)?

A:
```typescript
// Update schema
model User {
  id Int @id @default(autoincrement())
  name String
  email String @unique
  posts Post[]                  // ← One user has many posts
  createdAt DateTime @default(now())
}

model Post {
  id Int @id @default(autoincrement())
  title String
  content String
  userId Int
  user User @relation(fields: [userId], references: [id])
}

// Now you can:
const userWithPosts = await prisma.user.findUnique({
  where: { id: 1 },
  include: { posts: true }     // ← Load related posts
});
```

---

### Q: How to add authentication?

A:
```bash
npm install @nestjs/jwt bcrypt

# Then in service:
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

// Hash password
const hashed = await bcrypt.hash(password, 10);

// Verify password
const valid = await bcrypt.compare(password, user.hashedPassword);

// Generate token
const token = this.jwt.sign({ userId: user.id });
```

---

## When to Ask for Help

✅ **Ask when:**
- Error messages don't make sense
- Can't figure out why database isn't updating
- Need to add new feature
- Performance is slow

❌ **Don't ask for:**
- Lazy reasons (try searching documentation first)
- Without error message or code snippet
- Without trying to debug yourself first

---

## Resources

- 📚 [NestJS Documentation](https://docs.nestjs.com/)
- 📚 [Prisma Documentation](https://www.prisma.io/docs/)
- 📚 [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- 🎓 [HTTP Status Codes](https://httpwg.org/specs/rfc9110.html#status.codes)
- 🎓 [REST API Best Practices](https://restfulapi.net/)

---

## Final Checklist

Before moving to next feature, ensure you understand:

- ✅ How to create a user (POST /users)
- ✅ How to read all users (GET /users)
- ✅ How to read one user (GET /users/:id)
- ✅ How to update a user (PUT /users/:id)
- ✅ How to delete a user (DELETE /users/:id)
- ✅ What DTOs do
- ✅ What Prisma does
- ✅ What error codes mean
- ✅ How to test with Postman/curl
- ✅ How to read database directly

Once you master these, you can build any CRUD app! 🚀

---

Happy learning! 🎉

If something is still unclear, re-read the relevant guide or create a small test project to experiment!
