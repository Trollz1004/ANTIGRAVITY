import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import LandingPage from '../App';

vi.mock('../lib/api', () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

it('the site loads only its own scripts', () => {
  render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>
  );
  const added = [...document.querySelectorAll('script[src]')].map(el =>
    el.getAttribute('src')
  );
  const html = readFileSync(
    path.resolve(__dirname, '../../index.html'),
    'utf8'
  );
  const inPage = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map(
    m => m[1]
  );
  for (const src of [...added, ...inPage]) expect(src).toMatch(/^\/(?!\/)/);
});
