import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * A match who tells you to lie to your bank about a money transfer needs its
 * own post. The blog builder reads public/blog/*.md at build time, so the
 * post file is the thing under test.
 */
const POST = path.resolve(
  __dirname,
  '..',
  '..',
  'public',
  'blog',
  'match-tells-you-to-lie-to-your-bank.md'
);

const read = () => readFileSync(POST, 'utf8');

describe('blog post: a match tells you to lie to your bank', () => {
  it('exists as a markdown post the blog builder will pick up', () => {
    const text = read();
    expect(text.startsWith('---\n')).toBe(true);
    expect(text).toContain(
      'canonical: "https://youandinotai.com/blog/match-tells-you-to-lie-to-your-bank"'
    );
  });

  it('keeps the dollar signs on the Founder prices', () => {
    const text = read();
    expect(text).toContain('$14.99 a month');
    expect(text).toContain('$39.99 for 3 months');
    expect(text).toContain('$99.99 for 12 months');
  });

  it('links the sign-up page exactly once', () => {
    const text = read();
    const links = text.match(/\]\(\/register\?src=blog-bank-lie\)/g) ?? [];
    expect(links).toHaveLength(1);
    expect(text).not.toMatch(/https?:\/\/[^\s)]*\/register/);
  });

  it('says nothing the product does not do', () => {
    const text = read();
    expect(text.toLowerCase()).not.toMatch(/\b(prompt|beta|waitlist|launch)\b/);
  });
});
