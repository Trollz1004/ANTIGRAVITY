import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { DiscoverSettings } from '../app/components/DiscoverSettings';

it('omits unsupported Discover filters and save actions', () => {
  const onClose = vi.fn();
  render(<DiscoverSettings open onClose={onClose} />);

  expect.soft(screen.queryByText('Show Me')).toBeNull();
  expect
    .soft(screen.queryByRole('button', { name: 'Save Preferences' }))
    .toBeNull();
  expect(screen.getByText('My Sexuality')).toBeTruthy();
  expect.soft(screen.queryByText(/incognito/i)).toBeNull();
  expect
    .soft(screen.queryByText(/only visible to people you like/i))
    .toBeNull();
  expect.soft(screen.queryByText(/distance/i)).toBeNull();
  expect.soft(screen.queryByRole('slider')).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Close settings' }));
  expect(onClose).toHaveBeenCalledOnce();
});
