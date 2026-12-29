import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, renderHook, act, waitFor } from '@testing-library/react';
import { useChat } from './useChat';
import ChatWindow from '../components/ChatWindow';
import { api } from './api';

vi.mock('./api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

class MockWebSocket {
  static OPEN = 1;
  static CONNECTING = 0;
  static CLOSING = 2;
  static CLOSED = 3;
  static instances: MockWebSocket[] = [];

  url: string;
  readyState = MockWebSocket.OPEN;
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  send = vi.fn();
  close = vi.fn(() => {
    this.readyState = MockWebSocket.CLOSED;
  });

  constructor(url: string) {
    this.url = url;
    MockWebSocket.instances.push(this);
    queueMicrotask(() => {
      if (this.onopen) this.onopen();
    });
  }
}

describe('useChat plain message protocol', () => {
  const originalWebSocket = globalThis.WebSocket;

  beforeEach(() => {
    vi.clearAllMocks();
    MockWebSocket.instances = [];
    localStorage.setItem('access_token', 'test-token');
    Object.defineProperty(globalThis, 'WebSocket', {
      value: MockWebSocket,
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    localStorage.clear();
    Object.defineProperty(globalThis, 'WebSocket', {
      value: originalWebSocket,
      configurable: true,
      writable: true,
    });
  });

  it('opens the live connection where the server answers', async () => {
    vi.mocked(api.get).mockResolvedValue([]);
    renderHook(() => useChat('match-123'));
    await waitFor(() => expect(MockWebSocket.instances.length).toBe(1));
    expect(MockWebSocket.instances[0].url).toMatch(
      /^wss?:\/\/[^/]+\/api\/v1\/ws\/chat\/match-123\?token=test-token$/
    );
  });

  it('sends through the same route when live, so a refusal is reported', async () => {
    vi.mocked(api.get).mockResolvedValue([]);
    vi.mocked(api.post).mockRejectedValue(new Error('Too long'));
    const { result } = renderHook(() => useChat('match-123'));
    await waitFor(() => expect(result.current.connected).toBe(true));

    const typedText = 'Hey! Coffee at 3pm tomorrow?';
    await expect(result.current.sendMessage(typedText)).rejects.toThrow(
      'Too long'
    );
    expect(api.post).toHaveBeenCalledWith('/messages/match-123', {
      content: JSON.stringify({ type: 'plain', content: typedText }),
    });
    expect(MockWebSocket.instances[0].send).not.toHaveBeenCalled();
  });

  it('picks up what arrived while the live connection was opening', async () => {
    const late = {
      id: 'late',
      sender_id: 'user-b',
      content: 'just now',
      created_at: '2026-12-29T17:00:00Z',
    };
    vi.mocked(api.get).mockResolvedValueOnce([]).mockResolvedValue([late]);
    const { result } = renderHook(() => useChat('match-123'));
    await waitFor(() => expect(result.current.messages).toHaveLength(1));
  });

  it('keeps a live message that an older answer does not have yet', async () => {
    vi.mocked(api.get).mockResolvedValue([]);
    const { result } = renderHook(() => useChat('match-123'));
    await waitFor(() => expect(result.current.connected).toBe(true));
    let answer: (rows: unknown[]) => void = () => {};
    vi.mocked(api.get).mockReturnValueOnce(
      new Promise(resolve => (answer = resolve)) as never
    );
    await act(async () => {
      const loading = result.current.loadHistory('match-123');
      MockWebSocket.instances[0].onmessage?.({
        data: JSON.stringify({
          type: 'message',
          id: 'live',
          sender_id: 'user-b',
          content: 'live',
          created_at: '2026-12-29T17:01:00Z',
        }),
      });
      answer([]);
      await loading;
    });
    expect(result.current.messages.map(m => m.id)).toEqual(['live']);
  });

  const row = (n: number) => ({
    id: `m${n}`,
    sender_id: 'user-b',
    content: `message ${n}`,
    created_at: new Date(Date.UTC(2026, 11, 29, 17, 0, n)).toISOString(),
  });
  const rows = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => row(from + i));

  it('keeps older messages in place when the server sends only the newest', async () => {
    vi.mocked(api.get).mockResolvedValue(rows(1, 50));
    vi.mocked(api.post).mockResolvedValue({});
    const { result } = renderHook(() => useChat('match-123'));
    await waitFor(() => expect(result.current.connected).toBe(true));
    vi.mocked(api.get).mockResolvedValue(rows(2, 51));
    act(() =>
      MockWebSocket.instances[0].onmessage?.({
        data: JSON.stringify({ type: 'message', ...row(51) }),
      })
    );
    await act(async () => result.current.sendMessage('hello'));
    expect(result.current.messages.map(m => m.id)).toEqual(
      rows(1, 51).map(m => m.id)
    );
  });

  it('does not let a slow older answer undo a newer one', async () => {
    vi.mocked(api.get).mockResolvedValue([]);
    const { result } = renderHook(() => useChat('match-123'));
    await waitFor(() => expect(result.current.connected).toBe(true));
    let answer: (list: unknown[]) => void = () => {};
    vi.mocked(api.get)
      .mockReturnValueOnce(new Promise(r => (answer = r)) as never)
      .mockResolvedValueOnce([row(1)]);
    await act(async () => {
      const slow = result.current.loadHistory('match-123');
      await result.current.loadHistory('match-123');
      answer([]);
      await slow;
    });
    expect(result.current.messages.map(m => m.id)).toEqual(['m1']);
  });

  it('ignores an answer for a chat that was already left', async () => {
    let answer: (rows: unknown[]) => void = () => {};
    vi.mocked(api.get).mockReturnValueOnce(
      new Promise(resolve => (answer = resolve)) as never
    );
    vi.mocked(api.get).mockResolvedValue([]);
    const { result, rerender } = renderHook(({ id }) => useChat(id), {
      initialProps: { id: 'a' },
    });
    rerender({ id: 'b' });
    await waitFor(() => expect(MockWebSocket.instances.length).toBe(1));
    await act(async () =>
      answer([
        { id: 'a', sender_id: 'x', content: 'a', created_at: '2026-12-29' },
      ])
    );
    expect(result.current.messages).toEqual([]);
    expect(MockWebSocket.instances.map(ws => ws.url)).toEqual([
      expect.stringContaining('/ws/chat/b?'),
    ]);
  });

  it("does not carry one chat's messages into the next", async () => {
    vi.mocked(api.get).mockResolvedValueOnce([
      {
        id: 'a',
        sender_id: 'x',
        content: 'for a',
        created_at: '2026-12-29T17:00:00Z',
      },
    ]);
    vi.mocked(api.get).mockResolvedValue([]);
    const { result, rerender } = renderHook(({ id }) => useChat(id), {
      initialProps: { id: 'a' },
    });
    await waitFor(() => expect(MockWebSocket.instances.length).toBe(1));
    rerender({ id: 'b' });
    await waitFor(() => expect(MockWebSocket.instances.length).toBe(2));
    expect(result.current.messages).toEqual([]);
  });

  it('sends typed text unchanged inside the plain form over REST fallback when offline', async () => {
    localStorage.removeItem('access_token');
    vi.mocked(api.get).mockResolvedValue([]);
    vi.mocked(api.post).mockResolvedValue({});

    const { result } = renderHook(() => useChat('match-456'));

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/messages/match-456');
    });

    const typedText = 'Checking in from REST fallback';
    await act(async () => {
      await result.current.sendMessage(typedText);
    });

    expect(api.post).toHaveBeenCalledWith('/messages/match-456', {
      content: JSON.stringify({ type: 'plain', content: typedText }),
    });
  });

  it('shows received plain messages unchanged from history and WebSocket', async () => {
    const historyPlain = 'Hello from history — unchanged!';
    vi.mocked(api.get).mockResolvedValue([
      {
        id: 'msg-1',
        sender_id: 'user-b',
        content: JSON.stringify({ type: 'plain', content: historyPlain }),
        created_at: '2026-11-13T17:00:00Z',
      },
    ]);

    const { result } = renderHook(() => useChat('match-789'));

    await waitFor(() => {
      expect(result.current.messages).toHaveLength(1);
    });
    expect(result.current.messages[0].content).toBe(historyPlain);

    await waitFor(() => {
      expect(MockWebSocket.instances.length).toBe(1);
    });

    const livePlain = 'Live WebSocket reply — also unchanged!';
    act(() => {
      MockWebSocket.instances[0].onmessage?.({
        data: JSON.stringify({
          type: 'message',
          id: 'msg-2',
          sender_id: 'user-b',
          content: JSON.stringify({ type: 'plain', content: livePlain }),
          created_at: '2026-11-13T17:01:00Z',
        }),
      });
    });

    expect(result.current.messages).toHaveLength(2);
    expect(result.current.messages[1].content).toBe(livePlain);
  });

  it('shows "This message could not be shown" for old encrypted messages and never "[failed to decrypt]"', async () => {
    vi.mocked(api.get).mockResolvedValue([
      {
        id: 'old-enc-1',
        sender_id: 'user-b',
        content: JSON.stringify({
          type: 'encrypted',
          iv: 'AAAA',
          data: 'BBBB',
        }),
        created_at: '2026-11-12T12:00:00Z',
      },
    ]);

    const { result } = renderHook(() => useChat('match-old'));

    await waitFor(() => {
      expect(result.current.messages).toHaveLength(1);
    });
    expect(result.current.messages[0].content).toBe(
      'This message could not be shown'
    );
    expect(result.current.messages[0].content).not.toContain(
      '[failed to decrypt]'
    );
  });

  it('renders received plain messages in ChatWindow without any end-to-end encrypted claims', async () => {
    Element.prototype.scrollIntoView = vi.fn();
    vi.mocked(api.get).mockResolvedValue([
      {
        id: 'msg-window-1',
        sender_id: 'user-b',
        content: JSON.stringify({
          type: 'plain',
          content: 'Great to match with you!',
        }),
        created_at: '2026-11-13T17:02:00Z',
      },
    ]);

    const { getByText, container } = render(
      <ChatWindow
        matchId="match-ui"
        currentUserId="user-a"
        matchedUser={{
          display_name: 'Taylor',
          photos: [],
          verified: true,
        }}
      />
    );

    await waitFor(() => {
      expect(getByText('Great to match with you!')).toBeDefined();
    });

    expect(container.textContent).not.toMatch(/end-to-end encrypted/i);
  });
});
