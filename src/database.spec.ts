import { describe, it, expect } from 'vitest';
import { InMemoryDatabase } from './database.js';
import { NoTransactionError, KeyError } from './errors.js';

describe('InMemoryDatabase', () => {
  it('gets a key', () => {
    const db = new InMemoryDatabase();
    db.set('a', 10);
    expect(db.get('a')).toBe(10);
  });

  it('deletes a key', () => {
    const db = new InMemoryDatabase();
    db.set('b', 50);
    db.delete('b');

    expect(() => db.get('b')).toThrow(KeyError);
  });

  it('throws on get of non-existent key', () => {
    const db = new InMemoryDatabase();
    expect(() => db.get('missing_key')).toThrow(KeyError);
  });

  it('throws on get of deleted key inside a transaction', () => {
    const db = new InMemoryDatabase();
    db.set('a', 100);
    db.begin();
    db.delete('a');

    expect(() => db.get('a')).toThrow(KeyError);

    db.rollback();
    expect(db.get('a')).toBe(100);
  });

  it('commits a deletion', () => {
    const db = new InMemoryDatabase();
    db.set('b', 50);
    db.begin();
    db.delete('b');
    db.commit();

    expect(() => db.get('b')).toThrow(KeyError);
  });

  it('commits a simple transaction', () => {
    const db = new InMemoryDatabase();
    db.set('a', 10);
    db.begin();
    db.set('a', 20);
    db.set('b', 30);
    db.commit();
    expect(db.get('a')).toBe(20);
    expect(db.get('b')).toBe(30);
  });

  it('rolls back a simple transaction', () => {
    const db = new InMemoryDatabase();
    db.set('a', 10);
    db.begin();
    db.set('a', 20);
    db.rollback();
    expect(db.get('a')).toBe(10);
  });

  it('handles nested set transactions', () => {
    const db = new InMemoryDatabase();
    db.set('a', 10);

    db.begin();
    db.set('a', 20);

    db.begin();
    db.set('a', 30);
    expect(db.get('a')).toBe(30);

    db.rollback();
    expect(db.get('a')).toBe(20);

    db.commit();
    expect(db.get('a')).toBe(20);
  });

  it('handles nested delete transactions', () => {
    const db = new InMemoryDatabase();
    db.set('a', 10);

    db.begin();
    db.delete('a');

    db.begin();
    db.set('a', 30);
    expect(db.get('a')).toBe(30);

    db.rollback();
    expect(() => db.get('x')).toThrow(KeyError);

    db.commit();
    expect(() => db.get('x')).toThrow(KeyError);
  });

  it('throws NoTransactionError on commit with no active transaction', () => {
    const db = new InMemoryDatabase();
    expect(() => db.commit()).toThrow(NoTransactionError);
  });

  it('throws NoTransactionError on rollback with no active transaction', () => {
    const db = new InMemoryDatabase();
    expect(() => db.rollback()).toThrow(NoTransactionError);
  });

  describe('examples', () => {
    it('example 1', () => {
      const db = new InMemoryDatabase();
      db.set('a', 10);
      expect(db.get('a')).toBe(10);
    });

    it('example 2', () => {
      const db = new InMemoryDatabase();
      db.set('a', 10);

      db.begin();
      db.set('a', 20);
      expect(db.get('a')).toBe(20);

      db.begin();
      db.set('a', 30);
      expect(db.get('a')).toBe(30);

      db.rollback();
      expect(db.get('a')).toBe(20);

      db.commit();
      expect(db.get('a')).toBe(20);
    });

    it('example 3', () => {
      const db = new InMemoryDatabase();
      db.set('a', 10);

      db.begin();
      db.delete('a');
      db.commit();

      expect(() => db.get('a')).toThrow(KeyError);
    });
  });
});
