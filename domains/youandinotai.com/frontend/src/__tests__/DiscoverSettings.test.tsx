import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { DiscoverSettings } from '../app/components/DiscoverSettings';

it('keeps Discover preferences without offering incognito or distance filtering', () => {
  const onClose = vi.fn();
  render(<DiscoverSettings open onClose={onClose} />);

  expect(screen.getByText('Show Me')).toBeTruthy();
  expect(screen.getByText('My Sexuality')).toBeTruthy();
  expect.soft(screen.queryByText(/incognito/i)).toBeNull();
  expect.soft(screen.queryByText(/only visible to people you like/i)).toBeNull();
  expect.soft(screen.queryByText(/distance/i)).toBeNull();
  expect.soft(screen.queryByRole('slider')).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Save Preferences' }));
  expect(onClose).toHaveBeenCalledOnce();
});
