import { render, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import LandingPage from '../App';
import { Register } from '../app/pages/Register';

it('offers free registration before verification in the hero', () => {
  const { container } = render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>
  );
  const hero = container.querySelector<HTMLElement>(
    '[data-stage-card="about"]'
  )!;
  const [first, second] = within(hero).getAllByRole('link');
  expect(first.textContent).toContain('Create Free Account');
  expect(first.getAttribute('href')).toBe('/register');
  expect(first.classList.contains('ds-btn-signal')).toBe(true);
  expect(second.textContent).toContain('$1 Bot-Shield');
  expect(second.getAttribute('href')).toBe('/app/verify');
  expect(second.classList.contains('ds-btn-ghost')).toBe(true);
});

it('keeps a visible date of birth label associated with the date input', () => {
  const { getByText, getByRole } = render(
    <MemoryRouter initialEntries={['/register']}>
      <Register />
    </MemoryRouter>
  );
  const name = 'Date of birth (18+)';
  const label = getByText(name).closest('label');
  expect(label?.control).toBe(getByRole('textbox', { name }));
});
