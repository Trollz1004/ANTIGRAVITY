import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { AuthGuard } from '../app/AuthGuard';
import { BlockedPeople } from '../app/components/BlockedPeople';
import { Chat } from '../app/pages/Chat';
import { Discover } from '../app/pages/Discover';
import { Events } from '../app/pages/Events';
import { Inbox } from '../app/pages/Inbox';
import { Matches } from '../app/pages/Matches';
import { ProfileSetup } from '../app/pages/ProfileSetup';
import { VideoCallPage } from '../app/pages/VideoCall';
import { Volunteering } from '../app/pages/Volunteering';
import { LandingPage } from '../App';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { isSafetyToolsAvailable } from '../lib/safety';

vi.mock('../components/VideoChat', () => ({
  default: () => <p>camera is on</p>,
}));

const answers: Record<string, () => Response> = {};
const reply = (status: number, body: unknown) => () =>
  new Response(JSON.stringify(body), { status });
const answerFor = async (url: string, _options?: RequestInit) => {
  const key = Object.keys(answers).find(part => String(url).includes(part));
  if (!key) return reply(500, { detail: 'down' })();
  return answers[key]();
};
const fetched = vi.fn(answerFor);

const MEMBER = {
  id: 'me',
  user_id: 'me',
  email: 'me@example.com',
  display_name: 'Me',
  bot_shield_verified: true,
} as any;

beforeEach(() => {
  Object.keys(answers).forEach(key => delete answers[key]);
  fetched.mockReset();
  fetched.mockImplementation(answerFor);
  vi.stubGlobal('fetch', fetched);
  Element.prototype.scrollIntoView = vi.fn();
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem('access_token', 'a');
  localStorage.setItem('refresh_token', 'r');
  useAuth.setState({ user: MEMBER, loading: false, loadFailed: false });
});

const show = (page: React.ReactElement, at = '/') =>
  render(<MemoryRouter initialEntries={[at]}>{page}</MemoryRouter>);

describe('signing in and staying signed in', () => {
  it('says that a password is wrong, and keeps the page', async () => {
    answers['/auth/login'] = reply(401, { detail: 'Wrong email or password' });
    await expect(
      api.post('/auth/login', { email: 'a', password: 'b' })
    ).rejects.toThrow('Wrong email or password');
    expect(fetched).toHaveBeenCalledTimes(1);
  });

  it('keeps a member signed in when renewal is only out of reach', async () => {
    answers['/auth/refresh'] = reply(503, {});
    answers['/matches'] = reply(401, {});
    await expect(api.get('/matches')).rejects.toMatchObject({ status: 503 });
    expect(localStorage.getItem('refresh_token')).toBe('r');
  });

  it('offers another try instead of the sign-in page', async () => {
    useAuth.setState({ user: null, loading: true });
    show(
      <Routes>
        <Route element={<AuthGuard />}>
          <Route path="/app/boards" element={<p>boards</p>} />
        </Route>
        <Route path="/login" element={<p>sign in</p>} />
      </Routes>,
      '/app/boards'
    );
    const again = await screen.findByRole('button', { name: 'Try again' });
    expect(screen.queryByText('sign in')).toBeNull();
    answers['/auth/me'] = reply(200, MEMBER);
    fireEvent.click(again);
    await screen.findByText('boards');
  });
});

describe('pages that could not load', () => {
  it.each([
    ['matches', <Matches />, /no matches yet/i],
    ['inbox', <Inbox />, /no messages yet/i],
    ['discover', <Discover />, /no one new/i],
    ['events', <Events />, /no events yet/i],
    ['volunteering', <Volunteering />, /loading opportunities/i],
  ])('%s says so and offers another try', async (_name, page, untrue) => {
    show(page);
    await screen.findByRole('button', { name: 'Try again' });
    expect(screen.queryByText(untrue)).toBeNull();
  });

  it('does not let a blank form replace a saved profile', async () => {
    show(<ProfileSetup />);
    await screen.findByRole('button', { name: 'Try again' });
    expect(document.querySelector('form')).toBeNull();
  });

  it('shows the form to a member who has no profile yet', async () => {
    answers['/profiles/me'] = reply(404, { detail: 'none' });
    show(<ProfileSetup />);
    await waitFor(() => expect(document.querySelector('form')).toBeTruthy());
  });

  it('keeps the report and block buttons when one check fails', async () => {
    expect(await isSafetyToolsAvailable()).toBe(true);
    answers['/safety/blocks'] = reply(404, {});
    expect(await isSafetyToolsAvailable()).toBe(false);
  });
});

it('keeps a chat message that was not sent, and says so', async () => {
  class NoSocket {
    static OPEN = 1;
    readyState = 3;
    close() {}
  }
  vi.stubGlobal('WebSocket', NoSocket);
  show(
    <Routes>
      <Route path="/chat/:matchId" element={<Chat />} />
    </Routes>,
    '/chat/m1'
  );
  const box = screen.getByPlaceholderText('Type a message...');
  fireEvent.change(box, { target: { value: 'hello there' } });
  fireEvent.keyDown(box, { key: 'Enter' });
  await screen.findByText(/not sent/i);
  expect((box as HTMLInputElement).value).toBe('hello there');
});

it('starts the camera only after the member joins the call', async () => {
  answers['/video/rooms'] = reply(200, {});
  show(
    <Routes>
      <Route path="/video/:matchId" element={<VideoCallPage />} />
    </Routes>,
    '/video/m1'
  );
  expect(screen.queryByText('camera is on')).toBeNull();
  expect(fetched).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: /turn on camera/i }));
  await screen.findByText('camera is on');
});

it('opens the policy named in the address', () => {
  show(<LandingPage />, '/?policy=terms');
  expect(screen.getByRole('dialog', { name: /terms/i })).toBeTruthy();
});

it('lists blocked people and lets a member undo a block', async () => {
  answers['/safety/blocks'] = reply(200, [
    { blocked_user_id: 'u1', display_name: 'Sam' },
  ]);
  answers['/safety/users/u1/block'] = reply(200, { status: 'unblocked' });
  show(<BlockedPeople />);
  fireEvent.click(await screen.findByRole('button', { name: 'Unblock Sam' }));
  await screen.findByText('You have not blocked anyone.');
  expect(fetched.mock.calls.at(-1)?.[1]?.method).toBe('DELETE');
});

function openChat() {
  class NoSocket {
    static OPEN = 1;
    readyState = 3;
    close() {}
  }
  vi.stubGlobal('WebSocket', NoSocket);
  show(
    <Routes>
      <Route path="/chat/:matchId" element={<Chat />} />
    </Routes>,
    '/chat/m1'
  );
}

describe('an open chat', () => {
  it('shows the newest message without moving the rest of the page', async () => {
    answers['/messages/'] = reply(200, [
      {
        id: '1',
        sender_id: 'x',
        content: 'hi there',
        created_at: '2026-12-29T00:00:00Z',
      },
    ]);
    const tall = vi
      .spyOn(Element.prototype, 'scrollHeight', 'get')
      .mockReturnValue(900);
    openChat();
    const message = await screen.findByText('hi there');
    const list = message.closest('.overflow-y-auto') as HTMLElement;
    await waitFor(() => expect(list.scrollTop).toBe(900));
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    tall.mockRestore();
  });

  it('offers the safety button again after one failed look-up', async () => {
    answers['/safety/blocks'] = reply(200, []);
    answers['/messages/m1'] = reply(200, []);
    openChat();
    const again = await screen.findByRole('button', {
      name: /safety did not load/i,
    });
    answers['/matches/m1'] = reply(200, { user_id: 'u1', display_name: 'Sam' });
    fireEvent.click(again);
    await screen.findByRole('button', { name: 'Safety' });
  });

  it('does not call a chat empty when its messages did not load', async () => {
    openChat();
    const again = await screen.findByRole('button', { name: 'Try again' });
    expect(screen.queryByText('Break the Ice')).toBeNull();
    answers['/messages/m1'] = reply(200, []);
    fireEvent.click(again);
    await screen.findByText('Break the Ice');
  });

  it('keeps only what was typed after the message that was sent', async () => {
    let sent: (r: Response) => void = () => {};
    answers['/messages/m1'] = reply(200, []);
    openChat();
    await screen.findByText('Break the Ice');
    fetched.mockImplementationOnce(() => new Promise(r => (sent = r)));
    const box = screen.getByPlaceholderText(
      'Type a message...'
    ) as HTMLInputElement;
    fireEvent.change(box, { target: { value: 'hello' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    fireEvent.change(box, { target: { value: 'hello and more' } });
    sent(reply(200, {})());
    await waitFor(() => expect(box.value).toBe('and more'));
  });
});

it.each([
  ['events', <Events />, /no events yet/i],
  ['volunteering', <Volunteering />, /no opportunities/i],
])('%s does not look empty while trying again', async (_name, page, empty) => {
  show(page);
  const again = await screen.findByRole('button', { name: 'Try again' });
  const waiting: Array<(r: Response) => void> = [];
  fetched.mockImplementation(() => new Promise(r => void waiting.push(r)));
  fireEvent.click(again);
  expect(screen.queryByText(empty)).toBeNull();
  expect(screen.getByText(/loading/i)).toBeTruthy();
  fetched.mockImplementation(answerFor);
  waiting.forEach((answer, n) => answer(reply(200, n ? null : [])()));
  await screen.findByText(empty);
});

it('shows a loading note until the saved profile is here', () => {
  show(<ProfileSetup />);
  expect(document.querySelector('form')).toBeNull();
  expect(screen.getByText(/loading your profile/i)).toBeTruthy();
});

it('counts a person who is no longer blocked as unblocked', async () => {
  answers['/safety/blocks'] = reply(200, [
    { blocked_user_id: 'u1', display_name: 'Sam' },
  ]);
  answers['/safety/users/u1/block'] = reply(404, { detail: 'none' });
  show(<BlockedPeople />);
  const button = await screen.findByRole('button', { name: 'Unblock Sam' });
  fireEvent.click(button);
  expect((button as HTMLButtonElement).disabled).toBe(true);
  await screen.findByText('You have not blocked anyone.');
});

it('accepts an answer without a body', async () => {
  fetched.mockResolvedValueOnce(new Response(null, { status: 204 }));
  await expect(api.delete('/anything')).resolves.toBeUndefined();
});

it('shows the sign-in page, not a fault, after signing out', () => {
  useAuth.setState({ loadFailed: true });
  useAuth.getState().logout();
  expect(useAuth.getState().loadFailed).toBe(false);
});
