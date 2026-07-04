# NestJS + PostgreSQL CRUD Operations - Complete Learning Guide

## 📚 What is CRUD?
CRUD stands for: **Create**, **Read**, **Update**, **Delete**

These are the 4 fundamental operations for managing data in any application.

---

## 🏗️ Project Architecture Overview

```
┌─────────────────────────────────────────┐
│        HTTP CLIENT / POSTMAN             │
│      (sends requests & receives data)    │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│      USERS CONTROLLER (API Gateway)      │
│   - Receives HTTP requests               │
│   - Routes them to services              │
│   - Returns responses to client          │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│      USERS SERVICE (Business Logic)      │
│   - Validates data                       │
│   - Handles error checking               │
│   - Calls database methods               │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│      PRISMA SERVICE (Database ORM)       │
│   - Connects to PostgreSQL               │
│   - Manages queries                      │
│   - Handles data translation             │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│      PostgreSQL DATABASE                 │
│   - Stores actual data in tables         │
└─────────────────────────────────────────┘
```

---

## 📦 Key Components Explained

### 1️⃣ **Database Schema** (`prisma/schema.prisma`)
```prisma
model User {
  id        Int     @id @default(autoincrement())  // Primary key, auto-generated
  name      String                                   // User's name
  email     String  @unique                          // Email must be unique
  createdAt DateTime @default(now())                 // Timestamp, auto-generated
}
```

**Key Concepts:**
- `@id` = Primary key (unique identifier)
- `@default(autoincrement())` = PostgreSQL auto-generates ID (1, 2, 3...)
- `@unique` = No two users can have the same email
- `@default(now())` = Automatically sets timestamp to current date/time

---

### 2️⃣ **Data Transfer Objects (DTOs)** - Validation Layer

#### Create User DTO (`dto/create-user.dto.ts`)
```typescript
export class CreateUserDto {
  @IsNotEmpty()        // Field is required
  @IsString()          // Must be text
  @MinLength(2)        // At least 2 characters
  name: string;

  @IsNotEmpty()        // Field is required
  @IsEmail()           // Must be valid email format
  email: string;
}
```

**Why?** Validates data BEFORE it reaches the database. Catches bad data early.

#### Update User DTO (`dto/update-user.dto.ts`)
```typescript
export class UpdateUserDto {
  @IsOptional()        // Field is NOT required
  @IsString()
  @MinLength(2)
  name?: string;       // The ? means optional

  @IsOptional()
  @IsEmail()
  email?: string;
}
```

**Difference:** Uses `@IsOptional()` because user might only update name or email, not both.

---

### 3️⃣ **Controller** (`users/users.controller.ts`) - Entry Point

The Controller receives HTTP requests and routes them:

```typescript
@Controller('users')  // All routes start with /users
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // CREATE - POST /users
  @Post()
  async create(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    return this.usersService.create(createUserDto);
  }

  // READ ALL - GET /users
  @Get()
  async findAll(): Promise<UserResponseDto[]> {
    return this.usersService.findAll();
  }

  // READ ONE - GET /users/:id
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<UserResponseDto> {
    return this.usersService.findOne(id);
  }

  // UPDATE - PUT /users/:id
  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto
  ): Promise<UserResponseDto> {
    return this.usersService.update(id, updateUserDto);
  }

  // DELETE - DELETE /users/:id
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number): Promise<UserResponseDto> {
    return this.usersService.remove(id);
  }
}
```

**Decorators Explained:**
- `@Post()` = Listen for POST requests (CREATE)
- `@Get()` = Listen for GET requests (READ)
- `@Put()` = Listen for PUT requests (UPDATE)
- `@Delete()` = Listen for DELETE requests (DELETE)
- `@Body()` = Get data from request body
- `@Param()` = Get data from URL parameters
- `ParseIntPipe` = Convert string `:id` to number

---

### 4️⃣ **Service** (`users/users.service.ts`) - Business Logic

The Service contains the actual CRUD operations:

```typescript
@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // ✅ CREATE - Add new user to database
  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    try {
      const user = await this.prisma.user.create({
        data: createUserDto,  // { name: "John", email: "john@example.com" }
        select: {             // Only return these fields
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
      });
      return user;
    } catch (error) {
      if (error.code === 'P2002') {  // P2002 = unique constraint violation
        throw new BadRequestException('Email already in use');
      }
      throw new InternalServerErrorException('Failed to create user');
    }
  }

  // ✅ READ ALL - Get all users from database
  async findAll(): Promise<UserResponseDto[]> {
    return await this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });
  }

  // ✅ READ ONE - Get specific user by ID
  async findOne(id: number): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id },  // Find where id matches
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return user;
  }

  // ✅ UPDATE - Modify existing user
  async update(
    id: number,
    updateUserDto: UpdateUserDto
  ): Promise<UserResponseDto> {
    // First check if user exists
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    // Then update
    try {
      return await this.prisma.user.update({
        where: { id },
        data: updateUserDto,  // Only provided fields get updated
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new BadRequestException('Email already in use');
      }
      throw new InternalServerErrorException('Failed to update user');
    }
  }

  // ✅ DELETE - Remove user from database
  async remove(id: number): Promise<UserResponseDto> {
    // First check if user exists
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    // Then delete
    return await this.prisma.user.delete({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });
  }
}
```

**Key Concepts:**
- `async` = This operation takes time (waits for database)
- `await` = Wait for the database operation to complete
- `try/catch` = Handle errors gracefully
- `select` = Choose which fields to return (security: don't expose everything)
- `where` = Filter condition (WHERE in SQL)

---

### 5️⃣ **Prisma Service** (`prisma/prisma.service.ts`) - Database Connection

```typescript
@Injectable()
export class PrismaService extends PrismaClient {
  async onModuleInit() {
    await this.$connect();  // Connect to database when app starts
  }

  async onModuleDestroy() {
    await this.$disconnect();  // Disconnect when app stops
  }
}
```

**Lifecycle:**
1. App starts → `onModuleInit()` → connects to PostgreSQL
2. App receives requests → uses Prisma to query database
3. App stops → `onModuleDestroy()` → closes connection

---

## 🔄 Request Flow Example

### ✅ Creating a User

**Step 1:** Client sends HTTP request
```
POST /users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com"
}
```

**Step 2:** Controller receives request
- Decorators: `@Post()` + `@Body()` capture the data
- Data is automatically validated against `CreateUserDto`

**Step 3:** Service validates and processes
- Calls `this.prisma.user.create()`
- Prisma generates SQL query

**Step 4:** PostgreSQL executes query
```sql
INSERT INTO "User" (name, email, "createdAt")
VALUES ('John Doe', 'john@example.com', NOW())
```

**Step 5:** Response sent back
```
Status: 201 (Created)
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

## 🌐 API Endpoints (URLs)

| Operation | HTTP Method | Endpoint | Body |
|-----------|------------|----------|------|
| **Create** | POST | `/users` | `{ name, email }` |
| **Read All** | GET | `/users` | — |
| **Read One** | GET | `/users/1` | — |
| **Update** | PUT | `/users/1` | `{ name?, email? }` |
| **Delete** | DELETE | `/users/1` | — |

---

## 🧪 Testing with Postman

### Create User
```
POST http://localhost:3000/users
{
  "name": "Alice",
  "email": "alice@example.com"
}
```

### Get All Users
```
GET http://localhost:3000/users
```

### Get Specific User
```
GET http://localhost:3000/users/1
```

### Update User
```
PUT http://localhost:3000/users/1
{
  "name": "Alice Updated",
  "email": "alice.new@example.com"
}
```

### Delete User
```
DELETE http://localhost:3000/users/1
```

---

## 🛡️ Error Handling

The service includes intelligent error handling:

```typescript
try {
  // Attempt database operation
} catch (error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {  // Unique constraint failed
      throw new BadRequestException('Email already in use');
    }
  }
  throw new InternalServerErrorException('Operation failed');
}
```

**Common Error Codes:**
- `P2002` = Unique constraint violation (duplicate email)
- `P2025` = Record to update/delete not found

---

## 📋 Summary: The CRUD Cycle

| Operation | What It Does | SQL Equivalent |
|-----------|------------|-----------------|
| **C**reate | Adds new user | `INSERT INTO user ...` |
| **R**ead | Fetches user(s) | `SELECT * FROM user ...` |
| **U**pdate | Modifies user | `UPDATE user SET ...` |
| **D**elete | Removes user | `DELETE FROM user WHERE ...` |

---

## 🚀 Next Steps to Deepen Learning

1. **Add new fields** to User model (phone number, age, etc.)
2. **Add validation** (stronger password rules, regex patterns)
3. **Add relationships** (Users have Posts, Posts have Comments)
4. **Add pagination** (Get 10 users at a time)
5. **Add filtering** (Get users by email, name, etc.)
6. **Add sorting** (Get users sorted by name)
7. **Add authentication** (Login, JWT tokens)
8. **Add authorization** (Only admin can delete users)

---

## 💡 Key Takeaways

- **Controller** = Receives requests, validates input
- **Service** = Contains business logic, error handling
- **Prisma** = ORM (Object-Relational Mapping) that translates to SQL
- **DTOs** = Validation & security layer
- **Async/Await** = Handle database operations that take time
- **Structured Error Handling** = Show meaningful error messages

Happy learning! 🎉
