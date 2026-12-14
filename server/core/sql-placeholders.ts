/**
 * SQLite write statements use `?` placeholders; PostgreSQL needs `$1..$n`.
 *
 * Translating here, once, means the ~934 SQL lines spread over 332 modules do not have to be
 * renumbered by hand during F1.3. The scan is a small state machine, not a regex, because `?`
 * inside a string literal, an identifier, a dollar-quoted body or a comment is data, not a
 * placeholder.
 *
 * Deliberately NOT handled: PostgreSQL's jsonb `?` operator. It does not appear in the codebase,
 * and if a query needs it, it must be written as `OPERATOR(pg_catalog.?)` so this function
 * leaves it alone — a silent wrong translation is worse than a loud one.
 */
export function toPgPlaceholders(sql: string): string {
  let out = '';
  let n = 0;
  let i = 0;

  while (i < sql.length) {
    const c = sql[i];
    const next = sql[i + 1];

    // -- line comment
    if (c === '-' && next === '-') {
      const end = sql.indexOf('\n', i);
      const stop = end === -1 ? sql.length : end + 1;
      out += sql.slice(i, stop);
      i = stop;
      continue;
    }

    // /* block comment */
    if (c === '/' && next === '*') {
      const end = sql.indexOf('*/', i + 2);
      const stop = end === -1 ? sql.length : end + 2;
      out += sql.slice(i, stop);
      i = stop;
      continue;
    }

    // single-quoted string ('' escapes a quote)
    if (c === "'") {
      let j = i + 1;
      while (j < sql.length) {
        if (sql[j] === "'") {
          if (sql[j + 1] === "'") { j += 2; continue; }
          break;
        }
        j++;
      }
      const stop = Math.min(j + 1, sql.length);
      out += sql.slice(i, stop);
      i = stop;
      continue;
    }

    // double-quoted identifier ("..." escapes with "")
    if (c === '"') {
      let j = i + 1;
      while (j < sql.length) {
        if (sql[j] === '"') {
          if (sql[j + 1] === '"') { j += 2; continue; }
          break;
        }
        j++;
      }
      const stop = Math.min(j + 1, sql.length);
      out += sql.slice(i, stop);
      i = stop;
      continue;
    }

    // dollar-quoted string: $$...$$ or $tag$...$tag$
    if (c === '$') {
      const open = /^\$([A-Za-z_][A-Za-z0-9_]*)?\$/.exec(sql.slice(i));
      if (open) {
        const tag = open[0];
        const end = sql.indexOf(tag, i + tag.length);
        const stop = end === -1 ? sql.length : end + tag.length;
        out += sql.slice(i, stop);
        i = stop;
        continue;
      }
    }

    if (c === '?') {
      n += 1;
      out += `$${n}`;
      i += 1;
      continue;
    }

    out += c;
    i += 1;
  }

  return out;
}
