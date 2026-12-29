import { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Shield, Flame, Loader2, Video } from 'lucide-react';
import { useChat } from '../../lib/useChat';
import { useAuth } from '../../lib/auth';
import { api } from '../../lib/api';
import { isSafetyToolsAvailable } from '../../lib/safety';
import { GoogleGenAI } from '@google/genai';
import { LoadFailed } from '../components/LoadFailed';
import { SafetyDrawer } from '../components/SafetyDrawer';
import { OptimizedImage } from '../../components/OptimizedImage';

async function generateIcebreaker(): Promise<string> {
  const ai = new GoogleGenAI({
    apiKey: 'PROXY',
    httpOptions: { baseUrl: 'https://gemini-proxy.joshlcoleman.workers.dev' },
  });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: 'Generate one creative, fun, flirty icebreaker message for a dating app. Keep it under 2 sentences. Be witty but respectful. No emojis. No quotes around it. Just the message.',
          },
        ],
      },
    ],
    config: {
      systemInstruction:
        'You are the Icebreaker Engine for YouAndiNotAi dating platform. Generate short, clever, human-sounding opening messages that feel natural — not cheesy, not generic. Think first-message-that-actually-gets-a-reply energy.',
      temperature: 1.0,
    },
  });
  return (
    response.text ||
    "I don't usually message first, but your profile made me rethink my whole strategy."
  );
}

export function Chat() {
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { messages, historyFailed, connected, sendMessage, loadHistory } =
    useChat(matchId || null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [icebreakerLoading, setIcebreakerLoading] = useState(false);
  const [matchDisplayName, setMatchDisplayName] = useState('Chat');
  const [matchUserId, setMatchUserId] = useState<string | null>(null);
  const [matchFailed, setMatchFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [safetyAvailable, setSafetyAvailable] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchId) loadHistory(matchId);
  }, [matchId, loadHistory]);

  useEffect(() => {
    void isSafetyToolsAvailable().then(setSafetyAvailable);
  }, []);

  useEffect(() => {
    if (!matchId) return;
    setMatchFailed(false);
    api
      .get<{ user_id: string; display_name: string }>(`/matches/${matchId}`)
      .then(match => {
        setMatchDisplayName(match.display_name);
        setMatchUserId(match.user_id);
      })
      .catch(() => {
        setMatchDisplayName('Chat');
        setMatchUserId(null);
        setMatchFailed(true);
      });
  }, [matchId, attempt]);

  useEffect(() => {
    // Move only the list, so the name and Safety button stay on screen.
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setSending(true);
    setSendError('');
    try {
      await sendMessage(text);
      // Keep anything typed while the message was on its way.
      setInput(now => {
        const rest = now.trimStart();
        return rest.startsWith(text)
          ? rest.slice(text.length).trimStart()
          : now;
      });
    } catch {
      setSendError('Not sent. Your message is still here. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleIcebreaker = async () => {
    setIcebreakerLoading(true);
    try {
      const line = await generateIcebreaker();
      setInput(line);
    } catch {
      setInput(
        "I don't usually message first, but your profile made me rethink my whole strategy."
      );
    } finally {
      setIcebreakerLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100dvh-177px)] md:h-[calc(100dvh-40px)] flex-col bg-[#0A0B0D] text-[#F4F1EA]">
      <div className="flex items-center gap-3 border-b border-[#3A3F45] bg-[#12151A] px-4 py-4 relative z-10">
        <Link to="/app/inbox" className="app-back-link p-1">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <div className="app-kicker mb-1">Messages</div>
          <h2 className="text-lg font-bold tracking-[-0.02em] text-[#F4F1EA]">
            {matchDisplayName}
          </h2>
          {connected && (
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-[#58D68D]" />
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#F4F1EA]">
                Online
              </span>
            </div>
          )}
        </div>
        {matchFailed && (
          <button
            type="button"
            onClick={() => setAttempt(count => count + 1)}
            className="min-h-[44px] rounded-[10px] border border-[#FFD21E] bg-[#1A1E25] px-4 text-sm font-bold text-[#F4F1EA]"
          >
            Safety did not load. Try again
          </button>
        )}
        {matchUserId && safetyAvailable && (
          <button
            type="button"
            onClick={() => setSafetyOpen(true)}
            className="flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[#3A3F45] bg-[#1A1E25] px-4 text-xs font-bold uppercase tracking-[0.14em] text-[#F4F1EA] hover:border-[#FFD21E]"
          >
            <Shield size={14} className="text-[#FFD21E]" />
            Safety
          </button>
        )}
        {matchId && (
          <Link
            to={`/app/video/${matchId}`}
            aria-label="Video"
            className="flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[#FFD21E] bg-[#FFD21E] px-4 text-xs font-bold uppercase tracking-[0.14em] text-[#0A0B0D] no-underline"
          >
            <Video size={14} />
            <span className="hidden sm:inline">Video</span>
          </Link>
        )}
      </div>

      {/* Messages */}
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto p-4 space-y-3 app-bg-premium"
      >
        {messages.length === 0 && historyFailed && (
          <LoadFailed onRetry={() => matchId && void loadHistory(matchId)} />
        )}
        {messages.length === 0 && !historyFailed && (
          <div className="text-center mt-12 animate-fade-in">
            {/* Flaming Heart Icebreaker */}
            <div className="relative w-32 h-32 mx-auto mb-5">
              <OptimizedImage
                src="/icebreaker.jpg"
                alt="Break the Ice"
                className="w-32 h-32 rounded-2xl object-cover shadow-[0_0_30px_rgba(239,68,68,0.3)]"
                loading="eager"
              />
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-black/50 to-transparent" />
            </div>
            <p className="text-[#F4F1EA] font-bold text-lg mb-1 tracking-[-0.02em]">
              Break the Ice
            </p>
            <p className="text-[#C9CBCE] text-xs mb-5 max-w-xs mx-auto font-medium">
              Heart on fire but frozen on words? Let AI craft the perfect
              opener.
            </p>
            <button
              onClick={handleIcebreaker}
              disabled={icebreakerLoading}
              className="app-button-accent px-6 py-3 text-sm disabled:opacity-60"
            >
              {icebreakerLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Melting the
                  ice...
                </>
              ) : (
                <>
                  <Flame size={16} /> Generate Icebreaker
                </>
              )}
            </button>
            <p className="text-[#9DA3AA] text-[10px] mt-3 uppercase tracking-widest font-bold">
              Powered by Gemini AI
            </p>
          </div>
        )}
        {messages.map((msg, i) => {
          const isMine = msg.sender_id === user?.user_id;
          const showTimestamp =
            i === 0 ||
            new Date(msg.created_at).getTime() -
              new Date(messages[i - 1].created_at).getTime() >
              300000;
          return (
            <div key={msg.id}>
              {showTimestamp && (
                <div className="text-center my-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] px-3 py-1 glass rounded-full text-[#C9CBCE]">
                    {new Date(msg.created_at).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              )}
              <div
                className={`flex ${
                  isMine ? 'justify-end' : 'justify-start'
                } animate-slide-up`}
              >
                <div
                  className={`max-w-[75%] px-4 py-3 text-sm leading-relaxed ${
                    isMine
                      ? 'rounded-2xl rounded-br-md border border-[#FFD21E] bg-[#1A1E25] text-[#F4F1EA]'
                      : 'rounded-2xl rounded-bl-md border border-[#3A3F45] bg-[#12151A] text-[#F4F1EA]'
                  }`}
                >
                  <p className="break-words text-[#F4F1EA]">{msg.content}</p>
                  <span
                    className={`text-[10px] mt-1.5 block text-right font-bold uppercase tracking-[0.12em] ${
                      isMine ? 'text-[#FFD21E]' : 'text-[#9DA3AA]'
                    }`}
                  >
                    {new Date(msg.created_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input — dark DREAM Space surface */}
      <div className="border-t border-[#3A3F45] bg-[#12151A] p-4 relative">
        {sendError && (
          <p role="alert" className="mb-3 text-[18px] font-bold text-[#FFD21E]">
            {sendError}
          </p>
        )}
        <div className="flex gap-2 items-end">
          {/* Icebreaker mini button */}
          <button
            onClick={handleIcebreaker}
            disabled={icebreakerLoading}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-[#3A3F45] bg-[#1A1E25] text-[#FFD21E] transition-all duration-200 hover:border-[#FFD21E] disabled:opacity-30"
            title="Generate icebreaker"
          >
            {icebreakerLoading ? (
              <Loader2 size={18} className="text-[#FFD21E] animate-spin" />
            ) : (
              <Flame size={18} className="text-[#FFD21E]" />
            )}
          </button>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && void handleSend()}
            placeholder="Type a message..."
            className="app-input input-glow flex-1"
          />
          <button
            onClick={() => void handleSend()}
            disabled={!input.trim() || sending}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-[#FFD21E] bg-[#FFD21E] text-[#0A0B0D] transition-all duration-200 hover:bg-[#E6B800] disabled:opacity-30 disabled:shadow-none"
          >
            <Send size={18} className="text-[#0A0B0D]" />
          </button>
        </div>
      </div>

      {matchUserId && safetyAvailable && (
        <SafetyDrawer
          open={safetyOpen}
          targetUserId={matchUserId}
          targetName={matchDisplayName}
          source="chat"
          onClose={() => setSafetyOpen(false)}
          onBlocked={() => {
            navigate('/app/inbox', { replace: true });
          }}
        />
      )}
    </div>
  );
}
