# 📝 Questions API Guide - Pagination & Soft Delete

Complete API for managing quiz questions with **pagination, soft delete, and random selection**.

---

## 🚀 Quick Start

```bash
# 1. Start the app
npm run start:dev

# 2. Create a question
curl -X POST http://localhost:3000/questions \
  -H "Content-Type: application/json" \
  -d '{
    "title": "What is NestJS?",
    "description": "A progressive Node.js framework",
    "options": "[\"Framework\", \"Language\", \"Database\"]",
    "correctAnswer": "Framework",
    "category": "NestJS",
    "difficulty": 1
  }'

# 3. Get paginated questions
curl http://localhost:3000/questions?page=1&limit=10
```

---

## 📋 API Endpoints

### **1️⃣ POST /questions - Create Question**

**Purpose:** Add new question to database

**Request:**
```
Method: POST
URL: http://localhost:3000/questions
Content-Type: application/json

Body:
{
  "title": "What is TypeScript?",
  "description": "A programming language built on JavaScript",
  "options": "[\"Language\", \"Framework\", \"Library\"]",
  "correctAnswer": "Language",
  "category": "TypeScript",
  "difficulty": 1
}
```

**Required Fields:**
- `title` (string, 5-500 chars)
- `description` (string, min 10 chars)
- `options` (JSON string, e.g., `"[\"A\", \"B\", \"C\"]"`)
- `correctAnswer` (string)

**Optional Fields:**
- `category` (string)
- `difficulty` (number, 1-3)

**Response (201 Created):**
```json
{
  "id": 1,
  "title": "What is TypeScript?",
  "description": "A programming language built on JavaScript",
  "options": "[\"Language\", \"Framework\", \"Library\"]",
  "correctAnswer": "Language",
  "category": "TypeScript",
  "difficulty": 1,
  "createdAt": "2026-07-04T10:30:00.000Z",
  "updatedAt": "2026-07-04T10:30:00.000Z",
  "deletedAt": null
}
```

---

### **2️⃣ GET /questions - Get All Questions (Paginated)**

**Purpose:** Fetch questions with pagination

**Request:**
```
Method: GET
URL: http://localhost:3000/questions?page=1&limit=10&includeDeleted=false
```

**Query Parameters:**
- `page` (number, default: 1) - Page number
- `limit` (number, default: 10) - Items per page
- `includeDeleted` (boolean, default: false) - Show soft-deleted questions

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "title": "What is TypeScript?",
      "description": "A programming language built on JavaScript",
      "options": "[\"Language\", \"Framework\", \"Library\"]",
      "correctAnswer": "Language",
      "category": "TypeScript",
      "difficulty": 1,
      "createdAt": "2026-07-04T10:30:00.000Z",
      "updatedAt": "2026-07-04T10:30:00.000Z",
      "deletedAt": null
    }
  ],
  "total": 50,
  "page": 1,
  "limit": 10,
  "pages": 5,
  "hasNextPage": true,
  "hasPreviousPage": false
}
```

**Response Explanation:**
- `data` - Array of questions
- `total` - Total number of questions (excluding deleted by default)
- `page` - Current page
- `limit` - Items per page
- `pages` - Total number of pages
- `hasNextPage` - Is there a next page?
- `hasPreviousPage` - Is there a previous page?

---

### **3️⃣ GET /questions/:id - Get Single Question**

**Purpose:** Fetch one specific question

**Request:**
```
Method: GET
URL: http://localhost:3000/questions/1
```

**Response (200 OK):**
```json
{
  "id": 1,
  "title": "What is TypeScript?",
  "description": "A programming language built on JavaScript",
  "options": "[\"Language\", \"Framework\", \"Library\"]",
  "correctAnswer": "Language",
  "category": "TypeScript",
  "difficulty": 1,
  "createdAt": "2026-07-04T10:30:00.000Z",
  "updatedAt": "2026-07-04T10:30:00.000Z",
  "deletedAt": null
}
```

**Error (404 Not Found):**
```json
{
  "statusCode": 404,
  "message": "Question with id 999 not found",
  "error": "Not Found"
}
```

---

### **4️⃣ PUT /questions/:id - Update Question**

**Purpose:** Modify question content

**Request:**
```
Method: PUT
URL: http://localhost:3000/questions/1
Content-Type: application/json

Body:
{
  "title": "Updated: What is TypeScript?",
  "difficulty": 2
}
```

**Response (200 OK):** Updated question object

---

### **5️⃣ DELETE /questions/:id - Soft Delete Question**

**Purpose:** Mark question as deleted (not permanently removed)

**Request:**
```
Method: DELETE
URL: http://localhost:3000/questions/1
```

**Response (200 OK):**
```json
{
  "id": 1,
  "title": "What is TypeScript?",
  "description": "A programming language built on JavaScript",
  "options": "[\"Language\", \"Framework\", \"Library\"]",
  "correctAnswer": "Language",
  "category": "TypeScript",
  "difficulty": 1,
  "createdAt": "2026-07-04T10:30:00.000Z",
  "updatedAt": "2026-07-04T10:30:00.000Z",
  "deletedAt": "2026-07-04T10:35:00.000Z"  ← Now has deletion date
}
```

**What Happens:**
- `deletedAt` field is set to current timestamp
- Question is NOT removed from database
- Question won't show up in normal queries (by default)
- Can be restored anytime

---

### **6️⃣ POST /questions/:id/restore - Restore Soft-Deleted Question**

**Purpose:** Undelete a soft-deleted question

**Request:**
```
Method: POST
URL: http://localhost:3000/questions/1/restore
```

**Response (200 OK):**
```json
{
  "id": 1,
  "title": "What is TypeScript?",
  "description": "A programming language built on JavaScript",
  "options": "[\"Language\", \"Framework\", \"Library\"]",
  "correctAnswer": "Language",
  "category": "TypeScript",
  "difficulty": 1,
  "createdAt": "2026-07-04T10:30:00.000Z",
  "updatedAt": "2026-07-04T10:35:00.000Z",
  "deletedAt": null  ← Back to active!
}
```

---

### **7️⃣ DELETE /questions/:id/permanent - Hard Delete (Permanent)**

**Purpose:** Permanently delete question from database ⚠️

**Request:**
```
Method: DELETE
URL: http://localhost:3000/questions/1/permanent
```

**Response (204 No Content):**
- Question is completely removed from database
- Cannot be recovered
- Use with caution!

---

### **8️⃣ GET /questions/random - Get Random Questions**

**Purpose:** Get random questions for quiz

**Request:**
```
Method: GET
URL: http://localhost:3000/questions/random?limit=5
```

**Query Parameters:**
- `limit` (number, default: 5) - How many random questions

**Response (200 OK):**
```json
[
  {
    "id": 3,
    "title": "What is NestJS?",
    "description": "...",
    "options": "[\"Framework\", \"Language\", \"Database\"]",
    "correctAnswer": "Framework",
    "category": "NestJS",
    "difficulty": 2,
    "createdAt": "2026-07-04T10:30:00.000Z",
    "updatedAt": "2026-07-04T10:30:00.000Z",
    "deletedAt": null
  },
  {
    "id": 1,
    "title": "What is TypeScript?",
    "description": "...",
    "options": "[\"Language\", \"Framework\", \"Library\"]",
    "correctAnswer": "Language",
    "category": "TypeScript",
    "difficulty": 1,
    "createdAt": "2026-07-04T10:30:00.000Z",
    "updatedAt": "2026-07-04T10:30:00.000Z",
    "deletedAt": null
  }
]
```

---

### **9️⃣ GET /questions/category/:category - Get Questions by Category**

**Purpose:** Filter questions by category with pagination

**Request:**
```
Method: GET
URL: http://localhost:3000/questions/category/TypeScript?page=1&limit=10
```

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 10)
- `includeDeleted` (boolean, default: false)

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "title": "What is TypeScript?",
      "category": "TypeScript",
      ...
    }
  ],
  "total": 25,
  "page": 1,
  "limit": 10,
  "pages": 3,
  "hasNextPage": true,
  "hasPreviousPage": false
}
```

---

## 🧪 Postman Test Cases

### **Create 10 Sample Questions**

```json
{
  "title": "What is JavaScript?",
  "description": "Client-side scripting language",
  "options": "[\"Language\", \"Framework\", \"Library\"]",
  "correctAnswer": "Language",
  "category": "JavaScript",
  "difficulty": 1
}
```

Repeat for different topics: TypeScript, NestJS, React, PostgreSQL, etc.

---

### **Test Pagination**

1. **First Page:**
   ```
   GET http://localhost:3000/questions?page=1&limit=5
   ```

2. **Second Page:**
   ```
   GET http://localhost:3000/questions?page=2&limit=5
   ```

3. **Include Deleted:**
   ```
   GET http://localhost:3000/questions?page=1&limit=10&includeDeleted=true
   ```

---

### **Test Soft Delete Workflow**

```
1. Create question
   POST /questions

2. Soft delete it
   DELETE /questions/1

3. Verify it's gone from normal list
   GET /questions (won't see it)

4. See it with includeDeleted=true
   GET /questions?includeDeleted=true (see it!)

5. Restore it
   POST /questions/1/restore

6. Verify it's back
   GET /questions (see it again!)

7. Hard delete it
   DELETE /questions/1/permanent

8. Verify it's gone permanently
   GET /questions?includeDeleted=true (won't see it)
```

---

## 📊 Database Schema

```sql
CREATE TABLE "question" (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  description TEXT NOT NULL,
  options VARCHAR(1000) NOT NULL,
  correctAnswer VARCHAR(255) NOT NULL,
  category VARCHAR(255),
  difficulty INT DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL  ← Soft delete indicator
);

-- Indexes for performance
CREATE INDEX idx_question_category ON "question"(category) WHERE "deletedAt" IS NULL;
CREATE INDEX idx_question_difficulty ON "question"(difficulty) WHERE "deletedAt" IS NULL;
CREATE INDEX idx_question_deleted ON "question"("deletedAt");
```

---

## 🔑 Key Features

### **✅ Soft Delete**
- Questions marked deleted but NOT removed from database
- Can be restored anytime
- Keeps audit trail
- Queries exclude soft-deleted items by default

### **✅ Pagination**
- Configurable page and limit
- Metadata: total, pages, hasNextPage, hasPreviousPage
- Efficient database queries

### **✅ Random Questions**
- Get random questions for quiz
- Useful for quiz applications
- Doesn't return soft-deleted questions

### **✅ Category Filtering**
- Get questions by category
- Paginated results
- Perfect for organized quizzes

---

## 💡 Usage Examples

### **Example 1: Quiz Application**

```typescript
// Get random 5 questions for a quiz
GET /questions/random?limit=5

// Response: Array of 5 random questions
// User answers them
// POST /answers to score them
```

### **Example 2: Question Bank**

```typescript
// Get all JavaScript questions, page 2
GET /questions/category/JavaScript?page=2&limit=20

// Response: 20 questions from page 2
```

### **Example 3: Moderation**

```typescript
// Soft delete inappropriate question
DELETE /questions/5

// Later: Review soft-deleted questions
GET /questions?includeDeleted=true&page=1&limit=50

// Decide: Keep it deleted or restore
POST /questions/5/restore
```

---

## 🎓 What You Learned

✅ **Entity with Soft Delete** - Using `@DeleteDateColumn()`
✅ **Pagination** - Page, limit, total, pages
✅ **Query Builder** - Advanced filtering with TypeORM
✅ **Service Layer** - Complex business logic
✅ **DTOs** - Input validation
✅ **Random Selection** - `ORDER BY RANDOM()`
✅ **Category Filtering** - WHERE clauses
✅ **Restore Logic** - Handling soft-deleted items

---

## 📌 Next Steps

1. **Test all endpoints** in Postman
2. **Create sample questions** (20-30)
3. **Test pagination** with different page/limit combinations
4. **Test soft delete** workflow
5. **Test random questions** for quiz functionality
6. **Add category-based filtering** to UI

---

## 🚀 Start Using It!

```bash
# 1. Start app
npm run start:dev

# 2. Create questions (use Postman or curl)
# 3. Test pagination
# 4. Try soft delete
# 5. Restore deleted questions
# 6. Get random questions
```

**You now have a professional-grade questions API!** 🎉
