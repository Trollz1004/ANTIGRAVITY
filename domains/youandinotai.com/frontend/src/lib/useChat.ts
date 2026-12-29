/**
 * Real-time chat hook — WebSocket backed.
 * Connects to the live /api/v1/ws/chat/{match_id}?token= endpoint on the FastAPI backend.
 * Falls back to HTTP polling if the WS connection cannot be established.
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { api } from './api';

const PUBLIC_API_BASE = 'https://api.youandinotai.com/api/v1';
const PUBLIC_APP_HOSTS = new Set(['youandinotai.com', 'www.youandinotai.com']);

const API_BASE =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' &&
  PUBLIC_APP_HOSTS.has(window.location.hostname)
    ? PUBLIC_API_BASE
    : 'http://192.168.0.15:8000/api/v1');

const WS_BASE = API_BASE.replace(/^http/, 'ws');

const UNREADABLE_MESSAGE_TEXT = 'This message could not be shown';

export function decodeMessageContent(rawContent: string): string {
  try {
    const payload = JSON.parse(rawContent) as {
      type?: unknown;
      content?: unknown;
    };
    if (payload && typeof payload === 'object') {
      if (payload.type === 'plain' && typeof payload.content === 'string') {
        return payload.content;
      }
      if (payload.type === 'encrypted') {
        return UNREADABLE_MESSAGE_TEXT;
      }
    }
  } catch {
    // raw string — not a JSON payload
  }

  return rawContent;
}

export interface ChatMessage {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
  encrypted: boolean;
}

type ConnectionState = 'connecting' | 'connected' | 'polling' | 'disconnected';

export function useChat(matchId: string | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [historyFailed, setHistoryFailed] = useState(false);
  const [connectionState, setConnectionState] =
    useState<ConnectionState>('disconnected');
  const wsRef = useRef<WebSocket | null>(null);
  const pollRef = useRef<number | null>(null);
  const reconnectTimer = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const openChat = useRef<string | null>(null);
  const liveIds = useRef(new Set<string>());
  const asked = useRef(0);
  const shown = useRef(0);

  // ── Helpers ────────────────────────────────────────────────────────────────

  const appendMessage = useCallback((msg: ChatMessage) => {
    setMessages(prev => {
      if (prev.some(m => m.id === msg.id)) return prev; // dedupe
      return [...prev, msg];
    });
  }, []);

  const loadHistory = useCallback(async (id: string) => {
    const turn = ++asked.current;
    try {
      const history = await api.get<
        Array<{
          id: string;
          sender_id: string;
          content: string;
          created_at: string;
        }>
      >(`/messages/${id}`);

      if (openChat.current !== id) return; // The person has moved on.
      if (turn < shown.current) return; // A newer answer is already shown.
      shown.current = turn;

      const decoded: ChatMessage[] = history.map(m => ({
        ...m,
        content: decodeMessageContent(m.content),
        encrypted: false,
      }));

      // The answer holds the newest messages only. Keep the older ones already
      // shown, and any live message that arrived while it was on its way.
      const known = new Set(decoded.map(m => m.id));
      const start = decoded.length
        ? Date.parse(decoded[0].created_at)
        : -Infinity;
      setMessages(prev => {
        const rest = prev.filter(m => !known.has(m.id));
        const isOlder = (m: ChatMessage) => Date.parse(m.created_at) < start;
        return [
          ...rest.filter(isOlder),
          ...decoded,
          ...rest.filter(m => !isOlder(m) && liveIds.current.has(m.id)),
        ];
      });
      setHistoryFailed(false);
    } catch {
      // New messages still stream in; the page says the older ones are missing.
      if (openChat.current === id && turn > shown.current) {
        setHistoryFailed(true);
      }
    }
  }, []);

  // ── Polling fallback ────────────────────────────────────────────────────────

  const startPolling = useCallback(
    (id: string) => {
      if (pollRef.current) return;
      if (mountedRef.current) setConnectionState('polling');
      pollRef.current = window.setInterval(() => loadHistory(id), 5000);
    },
    [loadHistory]
  );

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      window.clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  // ── WebSocket ───────────────────────────────────────────────────────────────

  const connect = useCallback(
    async (id: string) => {
      if (wsRef.current?.readyState === WebSocket.OPEN) return;

      const token = localStorage.getItem('access_token');
      if (!token) return;

      if (mountedRef.current) setConnectionState('connecting');

      const ws = new WebSocket(`${WS_BASE}/ws/chat/${id}?token=${token}`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (mountedRef.current) setConnectionState('connected');
        stopPolling();
        // Pick up anything that arrived while this was opening.
        void loadHistory(id);
      };

      ws.onmessage = event => {
        try {
          const raw = JSON.parse(event.data as string) as {
            type: string;
            id: string;
            sender_id: string;
            content: string;
            created_at: string;
          };

          if (raw.type !== 'message') return;

          liveIds.current.add(raw.id);
          appendMessage({
            id: raw.id,
            sender_id: raw.sender_id,
            content: decodeMessageContent(raw.content),
            created_at: raw.created_at,
            encrypted: false,
          });
        } catch {
          // malformed frame — ignore
        }
      };

      ws.onclose = () => {
        wsRef.current = null;
        if (mountedRef.current) setConnectionState('disconnected');
        // Reconnect after 3s, fall back to polling after 3 attempts
        reconnectTimer.current = window.setTimeout(() => {
          startPolling(id);
        }, 3000);
      };

      ws.onerror = () => {
        ws.close();
      };
    },
    [appendMessage, loadHistory, startPolling, stopPolling]
  );

  const disconnect = useCallback(() => {
    if (reconnectTimer.current) {
      window.clearTimeout(reconnectTimer.current);
      reconnectTimer.current = null;
    }
    if (wsRef.current) {
      // Remove event listeners before closing to prevent callbacks after disconnect
      wsRef.current.onopen = null;
      wsRef.current.onmessage = null;
      wsRef.current.onclose = null;
      wsRef.current.onerror = null;
      wsRef.current.close();
      wsRef.current = null;
    }
    stopPolling();
    if (mountedRef.current) setConnectionState('disconnected');
  }, [stopPolling]);

  // ── Send ────────────────────────────────────────────────────────────────────

  const sendMessage = useCallback(
    async (content: string) => {
      if (!matchId || !content.trim()) return;

      const wireContent = JSON.stringify({ type: 'plain', content });

      // Sending always goes this way, so a refusal reaches the person typing.
      await api.post(`/messages/${matchId}`, { content: wireContent });
      await loadHistory(matchId);
    },
    [matchId, loadHistory]
  );

  // ── Lifecycle ───────────────────────────────────────────────────────────────

  useEffect(() => {
    mountedRef.current = true;
    openChat.current = matchId;
    liveIds.current.clear();
    setMessages([]);

    if (!matchId) {
      disconnect();
      return;
    }

    loadHistory(matchId).then(() => {
      if (openChat.current === matchId) void connect(matchId);
    });

    return () => {
      mountedRef.current = false;
      openChat.current = null;
      disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchId]);

  return {
    messages,
    historyFailed,
    connectionState,
    connected: connectionState === 'connected',
    sendMessage,
    loadHistory,
  };
}
