![TypeScript](https://img.shields.io/badge/typescript-blue)
![Node](https://img.shields.io/badge/node-%3E%3D18-green)

# memdb-tx
Transactional In-Memory Key Value Store (TypeScript)


# Problem

In software engineering, specifically within database systems and financial applications, transactions ensure that a
series of operations are treated as a single unit of work. This task requires you to implement a local, in-memory
key-value store that supports nested transactions.

When a transaction is "nested," changes made within an inner block are not finalized until the parent transaction (and
ultimately the outermost transaction) is committed. If any level of the transaction is rolled back, the state must
revert to the previous stable version.

# Functional Requirements

You must implement an `InMemoryDatabase` class with the following API:

1. Data Operations

   - `set(key, value)`: Insert or update a key with a specific value.
   - `get(key)`: Retrieve the value of a key. If the key does not exist (or has been deleted in the current transaction
     scope), raise a `KeyError`.
   - `delete(key)`: Remove a key from the database.

2. Transaction Management
   - `begin()`: Open a new transaction scope.
   - `commit()`: Save all changes made in the current scope. If it is a nested transaction, the changes are pushed to
     the parent scope. If it is the top-level transaction, changes are saved permanently to the main database state. If
     no transactions are started, throw a `NoTransactionError`.
   - `rollback()`: Discard all changes made in the current scope and return the state to how it was before the last
     begin(). If no transactions are started, throw a `NoTransactionError`.

# Running Tests

To run the test suite, use:

```bash
npm i
npm run test
```

# Examples

## Example 1

```typescript
const db = new InMemoryDatabase();
db.set("a", 10);
expect(db.get("a")).toBe(10);
```

## Example 2

```typescript
const db = new InMemoryDatabase();
db.set("a", 10);

db.begin();
db.set("a", 20);
expect(db.get("a")).toBe(20);

db.begin();
db.set("a", 30);
expect(db.get("a")).toBe(30);

db.rollback();
expect(db.get("a")).toBe(20);

db.commit();
expect(db.get("a")).toBe(20);
```

## Example 3

```typescript
const db = new InMemoryDatabase();
db.set("a", 10);

db.begin();
db.delete("a");
db.commit();

expect(() => db.get("a")).toThrow(KeyError);
```
