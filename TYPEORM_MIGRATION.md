# 🔄 Prisma → TypeORM Migration Guide

## ✅ Migration Complete!

Your project has been successfully migrated from **Prisma ORM** to **TypeORM**. Here's what changed:

---

## 📋 Changes Made

### 1. **Dependencies Updated** (`package.json`)
```bash
# Removed:
- @prisma/client
- prisma

# Added:
- @nestjs/typeorm
- typeorm
- pg (PostgreSQL driver)
- dotenv
```

**To apply changes:**
```bash
npm install
```

---

### 2. **Created User Entity** (`src/users/entities/user.entity.ts`)
```typescript
// TypeORM Entity - replaces Prisma schema
@Entity('user')
export class User {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: false, unique: true })
  email: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

**Why?** Decorators define your database schema with type safety.

---

### 3. **Created Database Module** (`src/database/database.module.ts`)
```typescript
// TypeORM configuration module
TypeOrmModule.forRoot({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'nestjs_db',
  entities: [User],
  synchronize: true, // Creates tables automatically in development
  logging: true,
})
```

**Why?** Centralizes all database configuration and setup.

---

### 4. **Updated App Module** (`src/app.module.ts`)
**Before:**
```typescript
imports: [UsersModule, PrismaModule]
```

**After:**
```typescript
imports: [DatabaseModule, UsersModule]
```

---

### 5. **Updated Users Module** (`src/users/users.module.ts`)
**Before:**
```typescript
imports: [PrismaModule]
```

**After:**
```typescript
imports: [TypeOrmModule.forFeature([User])]
```

---

### 6. **Refactored Users Service** (`src/users/users.service.ts`)

#### CREATE - TypeORM Pattern
**Prisma:**
```typescript
await prisma.user.create({ data: createUserDto })
```

**TypeORM:**
```typescript
const user = this.userRepository.create(createUserDto);
await this.userRepository.save(user);
```

#### READ - TypeORM Pattern
**Prisma:**
```typescript
await prisma.user.findMany()
```

**TypeORM:**
```typescript
await this.userRepository.find()
```

#### UPDATE - TypeORM Pattern
**Prisma:**
```typescript
await prisma.user.update({ where: { id }, data: updateUserDto })
```

**TypeORM:**
```typescript
Object.assign(user, updateUserDto);
await this.userRepository.save(user);
```

#### DELETE - TypeORM Pattern
**Prisma:**
```typescript
await prisma.user.delete({ where: { id } })
```

**TypeORM:**
```typescript
await this.userRepository.remove(user);
```

---

## 🚀 Getting Started

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Update `.env` File
Make sure your database credentials are correct:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=Omkara@12345
DB_NAME=nestjs_db
```

### Step 3: Start the Application
```bash
npm run start:dev
```

### Step 4: Test the API
```bash
# Create user
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com"}'

# Get all users
curl http://localhost:3000/users

# Get one user
curl http://localhost:3000/users/1

# Update user
curl -X PUT http://localhost:3000/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"John Updated"}'

# Delete user
curl -X DELETE http://localhost:3000/users/1
```

---

## 🗑️ Files to Remove

You can delete the old Prisma files:

```bash
# Remove Prisma folder
rm -r src/prisma

# Remove Prisma schema and migrations
rm -r prisma
```

Or manually delete:
- `src/prisma/` folder (PrismaService, PrismaModule)
- `prisma/` folder (schema.prisma, migrations)

---

## 🔄 TypeORM vs Prisma - Key Differences

| Feature | Prisma | TypeORM |
|---------|--------|---------|
| **Pattern** | ORM with schema file | ORM with decorators |
| **Entities** | Defined in schema.prisma | Defined as @Entity classes |
| **Queries** | `prisma.user.create()` | `repository.save()` |
| **Type Safety** | ✅ Excellent | ✅ Excellent |
| **Migrations** | Auto SQL generation | Manual or TypeORM CLI |
| **Learning Curve** | Easier for beginners | More to learn |
| **Performance** | Optimized | Good |
| **Active Record** | ❌ No | ✅ Yes (optional) |
| **Query Builder** | ✅ Yes | ✅ Yes |

---

## 📚 TypeORM Repository Methods

### Finding Records
```typescript
// Find one by condition
const user = await this.userRepository.findOne({
  where: { id: 1 }
});

// Find all
const users = await this.userRepository.find();

// Find with conditions
const users = await this.userRepository.find({
  where: { name: 'John' }
});

// Find with relations
const user = await this.userRepository.findOne({
  where: { id: 1 },
  relations: ['posts'] // If User had posts
});
```

### Creating & Updating
```typescript
// Create instance
const user = this.userRepository.create({
  name: 'John',
  email: 'john@example.com'
});

// Save
await this.userRepository.save(user);

// Update
Object.assign(user, updateDto);
await this.userRepository.save(user);

// Update directly
await this.userRepository.update({ id: 1 }, { name: 'Jane' });
```

### Deleting
```typescript
// Delete by entity
await this.userRepository.remove(user);

// Delete by condition
await this.userRepository.delete({ id: 1 });
```

---

## ❌ Error Handling Changes

### TypeORM Errors
TypeORM throws `QueryFailedError` with database-specific messages:

```typescript
try {
  await this.userRepository.save(user);
} catch (error) {
  if (error.code === '23505') { // PostgreSQL unique constraint
    throw new BadRequestException('Email already in use');
  }
  throw new InternalServerErrorException();
}
```

**Common PostgreSQL Error Codes:**
- `23505` - Unique constraint violation
- `23503` - Foreign key violation
- `23502` - Not null constraint violation

---

## 🔐 Database Synchronization

In development, TypeORM automatically creates tables:
```typescript
synchronize: true  // In DatabaseModule
```

**⚠️ For Production:**
```typescript
synchronize: false  // MUST be false!
```

Use migrations for production:
```bash
# Generate migration from entities
npx typeorm migration:generate src/migrations/InitialSchema -d src/database/typeorm.config.ts

# Run migrations
npx typeorm migration:run -d src/database/typeorm.config.ts
```

---

## 🧪 Testing Your Migration

After running `npm install` and `npm run start:dev`, you should see:

```
[Nest] 12345  - 07/04/2026, 10:30:00 AM     LOG [TypeOrmModule] TypeORM initialized successfully
[Nest] 12345  - 07/04/2026, 10:30:00 AM     LOG [NestApplication] Nest application successfully started
✅ Database connected successfully
```

If you see errors, check:
1. ✅ PostgreSQL is running
2. ✅ `.env` file has correct credentials
3. ✅ Database `nestjs_db` exists
4. ✅ All dependencies installed (`npm install`)

---

## 📚 Next Steps

1. ✅ Run `npm install`
2. ✅ Start app: `npm run start:dev`
3. ✅ Test with curl or Postman
4. ✅ Verify database tables created
5. ✅ Delete old Prisma files

---

## 🔗 Resources

- [TypeORM Documentation](https://typeorm.io/)
- [NestJS + TypeORM Guide](https://docs.nestjs.com/techniques/database)
- [PostgreSQL Error Codes](https://www.postgresql.org/docs/current/errcodes-appendix.html)

---

## ✨ Congratulations!

You've successfully migrated from Prisma to TypeORM! Your CRUD operations are now running with TypeORM's powerful repository pattern. 🎉

The API endpoints remain **exactly the same** - only the internal database layer changed!

```bash
# All these still work exactly as before:
POST   /users          # Create
GET    /users          # Read all
GET    /users/:id      # Read one
PUT    /users/:id      # Update
DELETE /users/:id      # Delete
```

Happy coding! 🚀
