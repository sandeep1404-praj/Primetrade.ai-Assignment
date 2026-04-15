# MongoDB Migration Guide

This document explains the changes made to migrate from PostgreSQL to MongoDB.

## Overview

The application has been updated to use MongoDB with Mongoose ODM instead of PostgreSQL with pg driver. This provides several benefits:

- **Flexible Schema**: MongoDB's document model is more flexible than SQL
- **Better for Node.js**: Native JSON-like documents match JavaScript objects
- **Easier Development**: Mongoose provides convenient schema validation and middleware
- **Scalability**: MongoDB supports horizontal scaling through sharding

## Changes Made

### Backend Dependencies

**Removed**:
```json
"pg": "^8.10.0"  // PostgreSQL driver
```

**Added**:
```json
"mongoose": "^7.5.0"  // MongoDB ODM
```

### Database Connection

**Before (PostgreSQL)**:
```javascript
import pg from 'pg';
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});
export const query = (text, params) => pool.query(text, params);
```

**After (MongoDB)**:
```javascript
import mongoose from 'mongoose';
await mongoose.connect(process.env.MONGODB_URL);
```

### Data Models

**Before (SQL)**:
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**After (MongoDB/Mongoose)**:
```javascript
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password_hash: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  created_at: { type: Date, default: Date.now }
});
```

### Route Changes

**Before (PostgreSQL)**:
```javascript
const result = await query('SELECT * FROM users WHERE email = $1', [email]);
const user = result.rows[0];
```

**After (MongoDB)**:
```javascript
const user = await User.findOne({ email });
```

Key differences:
- No SQL syntax needed
- Results are JavaScript objects, not database rows
- Automatic schema validation
- Automatic type conversion

### File Structure

**New Files Added**:
```
backend/src/models/
├── User.js       # User schema and methods
└── Task.js       # Task schema and methods
```

**Files Modified**:
```
backend/src/
├── db/index.js              # Now connects to MongoDB
├── routes/auth.js           # Uses Mongoose methods
├── routes/tasks.js          # Uses Mongoose methods
└── .env.example             # Now uses MONGODB_URL
```

## Environment Variables

### MongoDB Connection

**Local**:
```env
MONGODB_URL=mongodb://localhost:27017/primetrade_db
```

**With Authentication**:
```env
MONGODB_URL=mongodb://username:password@host:27017/primetrade_db?authSource=admin
```

**Docker**:
```env
MONGODB_URL=mongodb://admin:changeme@mongo:27017/primetrade_db?authSource=admin
```

## Docker Compose Changes

**Before**:
```yaml
postgres:
  image: postgres:15-alpine
  environment:
    POSTGRES_DB: primetrade_db
    POSTGRES_USER: postgres
    POSTGRES_PASSWORD: postgres
  ports:
    - "5432:5432"
```

**After**:
```yaml
mongo:
  image: mongo:7.0-alpine
  environment:
    MONGO_INITDB_ROOT_USERNAME: admin
    MONGO_INITDB_ROOT_PASSWORD: changeme
  ports:
    - "27017:27017"
```

## Query Examples

### Find Operations

**PostgreSQL**:
```javascript
const result = await query('SELECT * FROM users WHERE role = $1', ['admin']);
```

**MongoDB**:
```javascript
const users = await User.find({ role: 'admin' });
```

### Insert Operations

**PostgreSQL**:
```javascript
const result = await query(
  'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING *',
  [name, email, hash]
);
```

**MongoDB**:
```javascript
const user = new User({ name, email, password_hash: hash });
await user.save();
```

### Update Operations

**PostgreSQL**:
```javascript
const result = await query(
  'UPDATE tasks SET status = $1 WHERE id = $2 RETURNING *',
  ['completed', taskId]
);
```

**MongoDB**:
```javascript
const task = await Task.findByIdAndUpdate(taskId, { status: 'completed' }, { new: true });
```

### Delete Operations

**PostgreSQL**:
```javascript
await query('DELETE FROM tasks WHERE id = $1', [taskId]);
```

**MongoDB**:
```javascript
await Task.findByIdAndDelete(taskId);
```

### Complex Queries

**PostgreSQL - Get user tasks with owner info**:
```javascript
const result = await query(`
  SELECT t.*, u.name as owner_name
  FROM tasks t
  JOIN users u ON t.user_id = u.id
  WHERE t.user_id = $1
  ORDER BY t.created_at DESC
`, [userId]);
```

**MongoDB - Get user tasks with owner info**:
```javascript
const tasks = await Task.find({ user_id: userId })
  .populate('user_id', 'name email')
  .sort({ created_at: -1 });
```

## ID Generation

**PostgreSQL**:
- Auto-incrementing integers (1, 2, 3...)
- `id: SERIAL PRIMARY KEY`

**MongoDB**:
- ObjectId (24-character hex strings)
- `_id: ObjectId` (automatic)

### Validating IDs

When retrieving tasks by ID, validate the ObjectId format:

```javascript
// Validate MongoDB ObjectId
if (!id.match(/^[0-9a-fA-F]{24}$/)) {
  return res.status(400).json({ error: 'Invalid task ID' });
}
```

## Status Codes and Errors

**Duplicate Email Error**:

**PostgreSQL**:
```javascript
if (error.code === '23505') {
  // Unique constraint violation
}
```

**MongoDB**:
```javascript
if (error.code === 11000) {
  // Duplicate key error
}
```

## Indexing

MongoDB automatically creates indexes on unique fields. Additional indexes created by models:

```javascript
taskSchema.index({ user_id: 1 });
taskSchema.index({ status: 1 });
```

These make queries like `find({ user_id })` faster.

## Frontend Changes

**No changes needed!** The frontend communicates via REST API and doesn't care about the database backend. All endpoints work identically.

## Setup Process

### Fresh Installation

1. **Install dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Set environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env with MongoDB URL
   ```

3. **Start MongoDB**:
   ```bash
   # Option 1: Docker
   docker-compose up -d mongo
   
   # Option 2: Local MongoDB server
   mongod
   
   # Option 3: MongoDB Atlas (cloud)
   # Use connection string from atlas.mongodb.com
   ```

4. **Start the server**:
   ```bash
   npm run dev
   ```

### Testing

The API endpoints work the same as before. Test them:

```bash
# Register
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Create task
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Task","description":"Test","status":"pending"}'
```

## Troubleshooting

### Connection Errors

**Issue**: `MongoServerError: connect ECONNREFUSED`

**Solution**: Ensure MongoDB is running:
```bash
# Check if MongoDB is running
mongosh

# Or with Docker
docker ps
docker-compose logs mongo
```

### Authentication Errors

**Issue**: `MongoServerError: not authorized on admin to execute command`

**Solution**: Ensure credentials and authSource are correct:
```env
# Correct format with authSource
MONGODB_URL=mongodb://username:password@host:27017/dbname?authSource=admin
```

### ID Validation Errors

**Issue**: `Invalid task ID`

**Solution**: Ensure you're using the full MongoDB ObjectId from the response, not a shortened version.

### Duplicate Key Errors

**Issue**: `E11000 duplicate key error`

**Solution**: Email is unique. Try registering with a different email.

## Performance Considerations

### Queries
- Mongoose queries return promises (no callback hell)
- Use `.lean()` for read-only queries to improve performance
- Use `.select()` to limit fields returned

### Indexes
- Models automatically index unique fields
- Consider adding indexes for frequently queried fields
- View indexes: `db.users.getIndexes()`

### Connections
- Mongoose manages connection pooling automatically
- Default connection pool size: 10
- Configure in connection options if needed

## Migration from PostgreSQL Data

If you have existing PostgreSQL data:

1. **Export from PostgreSQL** as JSON
2. **Transform** to MongoDB format
3. **Import** to MongoDB:
   ```bash
   mongoimport --db primetrade_db --collection users < users.json
   mongoimport --db primetrade_db --collection tasks < tasks.json
   ```

## References

- **Mongoose Docs**: https://mongoosejs.com
- **MongoDB Docs**: https://docs.mongodb.com
- **MongoDB Connection String**: https://docs.mongodb.com/manual/reference/connection-string
- **MongoDB Atlas**: https://www.mongodb.com/cloud/atlas

---

**Summary**: The migration maintains API compatibility while leveraging MongoDB's document-based flexibility. All endpoints work identically from the frontend perspective.
