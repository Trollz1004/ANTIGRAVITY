/**
 * Guards the Volunteer links in the app menus.
 *
 * The 2026-06-23 MVP commit (6312edf) dropped the Volunteer link from the
 * side menu while the /app/volunteer page kept shipping, so the page was
 * unreachable from the UI. Boards and Events were restored later; Volunteer
 * was not. These tests keep it from being cut again.
 *
 * Phone note: a fifth chip in the mobile top bar pushes the profile icon off
 * screen at 360px, so on phones the link lives at the top of the Events page
 * instead (md:hidden); the desktop side menu keeps the permanent entry.
 *
 * MUTATION-PROVED (run, then restored; the files are unmodified now):
 *   Volunteer entries present                    -> all tests pass
 *   desktop entry removed from AppShell.tsx      -> shell test fails
 *   Events-page link removed from Events.tsx     -> Events test fails
 * The failing runs are the point: the guards fail for the right reason when
 * the links are missing.
 */

import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { useAuth } from '../lib/auth';

vi.mock('../lib/api', () => ({
  api: { get: vi.fn().mockResolvedValue([]), post: vi.fn() },
}));

const fakeUser = {
  user_id: 'u-1',
  email: 'member@example.com',
  display_name: 'Test Member',
  bot_shield_verified: true,
  subscription_tier: null,
  subscription_active: false,
  subscription_expires_at: null,
  has_profile: true,
  adult_verified: true,
};

describe('AppShell keeps the Volunteer link in the desktop side menu', () => {
  it('renders a Volunteer link to /app/volunteer right after Events', async () => {
    useAuth.setState({ user: fakeUser, loading: false });
    const { AppShell } = await import('./AppShell');

    render(
      <MemoryRouter initialEntries={['/app/boards']}>
        <AppShell />
      </MemoryRouter>
    );

    // Scope to the desktop rail (the first <nav> in the shell).
    const desktopNav = screen.getAllByRole('navigation')[0];
    const events = desktopNav.querySelector('a[href="/app/events"]');
    const volunteer = desktopNav.querySelector('a[href="/app/volunteer"]');

    expect(events).not.toBeNull();
    expect(volunteer).not.toBeNull();
    expect(volunteer!.textContent).toContain('Volunteer');
    // Volunteer follows Events in document order, with nothing between them.
    expect(events!.compareDocumentPosition(volunteer!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
    expect(events!.nextElementSibling).toBe(volunteer);
  });
});

describe('Events page keeps the phone fallback link to Volunteer', () => {
  it('renders a Volunteer link to /app/volunteer at the top of the page', async () => {
    const { Events } = await import('./pages/Events');

    render(
      <MemoryRouter initialEntries={['/app/events']}>
        <Events />
      </MemoryRouter>
    );

    const volunteer = await screen.findByRole('link', { name: 'Volunteer' });
    expect(volunteer.getAttribute('href')).toBe('/app/volunteer');
  });
});
