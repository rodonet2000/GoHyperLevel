import { describe, expect, it } from 'vitest';
import { toPgPlaceholders } from '../server/core/sql-placeholders.js';

describe('toPgPlaceholders', () => {
  it('renumbers plain placeholders in order', () => {
    expect(toPgPlaceholders('SELECT * FROM t WHERE a = ? AND b = ?')).toBe('SELECT * FROM t WHERE a = $1 AND b = $2');
  });

  it('leaves SQL without placeholders untouched', () => {
    expect(toPgPlaceholders('SELECT 1')).toBe('SELECT 1');
  });

  it('numbers an IN list', () => {
    expect(toPgPlaceholders('SELECT * FROM t WHERE id IN (?,?,?)')).toBe('SELECT * FROM t WHERE id IN ($1,$2,$3)');
  });

  it('does not touch a ? inside a single-quoted string', () => {
    expect(toPgPlaceholders("SELECT 'what?' AS q FROM t WHERE id = ?")).toBe("SELECT 'what?' AS q FROM t WHERE id = $1");
  });

  it('understands doubled single quotes', () => {
    expect(toPgPlaceholders("SELECT 'it''s ?' AS q WHERE id = ?")).toBe("SELECT 'it''s ?' AS q WHERE id = $1");
  });

  it('does not touch a ? inside a double-quoted identifier', () => {
    expect(toPgPlaceholders('SELECT "a?b" FROM t WHERE id = ?')).toBe('SELECT "a?b" FROM t WHERE id = $1');
  });

  it('does not touch a ? inside a dollar-quoted body', () => {
    expect(toPgPlaceholders('SELECT $$ ? $$ AS q WHERE id = ?')).toBe('SELECT $$ ? $$ AS q WHERE id = $1');
    expect(toPgPlaceholders('SELECT $fn$ ? $fn$ AS q WHERE id = ?')).toBe('SELECT $fn$ ? $fn$ AS q WHERE id = $1');
  });

  it('does not touch a ? inside a line comment', () => {
    expect(toPgPlaceholders('SELECT 1 -- why?\nFROM t WHERE id = ?')).toBe('SELECT 1 -- why?\nFROM t WHERE id = $1');
  });

  it('does not touch a ? inside a block comment', () => {
    expect(toPgPlaceholders('SELECT /* ? */ 1 FROM t WHERE id = ?')).toBe('SELECT /* ? */ 1 FROM t WHERE id = $1');
  });

  it('keeps numbering across multiple statements separated by a semicolon', () => {
    expect(toPgPlaceholders('DELETE FROM t WHERE a = ?; INSERT INTO t (a) VALUES (?)')).toBe(
      'DELETE FROM t WHERE a = $1; INSERT INTO t (a) VALUES ($2)',
    );
  });

  it('leaves an unterminated string alone instead of looping', () => {
    expect(toPgPlaceholders("SELECT 'unterminated ?")).toBe("SELECT 'unterminated ?");
  });
});
