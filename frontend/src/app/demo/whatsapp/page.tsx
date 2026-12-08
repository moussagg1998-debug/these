'use client';

// Simulateur WhatsApp pour montrer le chatbot aux commerçants, depuis un
// simple navigateur (téléphone ou ordinateur). Même moteur que le vrai bot.
import { useCallback, useEffect, useRef, useState } from 'react';
import { COOKIE_PREFIX } from '@/lib/constants';

type ButtonOption = { id: string; title: string };
type ListSection = { title: string; rows: { id: string; title: string; description?: string }[] };
type Reply =
  | { type: 'text'; text: string }
  | { type: 'buttons'; text: string; buttons: ButtonOption[] }
  | { type: 'list'; text: string; button: string; sections: ListSection[] };
type Order = {
  ref: string;
  lines: { nom: string; qty: number; total: number }[];
  livraison: number;
  total: number;
  zone: string;
  adresse: string;
};
type Bubble = { id: number; from: 'bot' | 'me'; reply: Reply; time: string; used?: boolean };

const fcfa = (n: number) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} F`;
const clock = () => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

function csrfToken(): string {
  const name = `${COOKIE_PREFIX}-csrf`.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return m?.[1] ? decodeURIComponent(m[1]) : 'demo';
}

function newSessionId(): string {
  return `demo-${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`;
}

/** Rend le *gras* de WhatsApp et les retours à la ligne. */
function WaText({ text }: { text: string }) {
  return (
    <p className="whitespace-pre-wrap break-words text-[15px] leading-snug text-[#111b21]">
      {text
        .split(/(\*[^*\n]+\*)/g)
        .map((part, i) =>
          part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
            <strong key={i}>{part.slice(1, -1)}</strong>
          ) : (
            <span key={i}>{part}</span>
          ),
        )}
    </p>
  );
}

let bubbleId = 0;

export default function WhatsAppDemoPage() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [sheet, setSheet] = useState<{
    bubbleId: number;
    reply: Extract<Reply, { type: 'list' }>;
  } | null>(null);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const send = useCallback(
    async (
      input: { type: 'text'; text: string } | { type: 'choice'; id: string },
      label?: string,
      sid = sessionId,
    ) => {
      if (!sid) return;
      setError(null);
      if (label) {
        setBubbles((b) => [
          ...b,
          { id: ++bubbleId, from: 'me', reply: { type: 'text', text: label }, time: clock() },
        ]);
      }
      setTyping(true);
      try {
        const res = await fetch('/api/whatsapp/demo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-csrf-token': csrfToken() },
          credentials: 'same-origin',
          body: JSON.stringify({ sessionId: sid, input }),
        });
        const data = (await res.json()) as {
          replies?: Reply[];
          order?: Order | null;
          error?: string;
        };
        if (!res.ok) throw new Error(data.error ?? 'Erreur');
        // Petit délai « en train d'écrire… » pour que ça ressemble à WhatsApp.
        await new Promise((r) => setTimeout(r, 450));
        setBubbles((b) => [
          ...b,
          ...(data.replies ?? []).map((reply) => ({
            id: ++bubbleId,
            from: 'bot' as const,
            reply,
            time: clock(),
          })),
        ]);
        if (data.order) setLastOrder(data.order);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Connexion impossible');
      } finally {
        setTyping(false);
      }
    },
    [sessionId],
  );

  const restart = useCallback(() => {
    const sid = newSessionId();
    sessionStorage.setItem('wa-demo-session', sid);
    setSessionId(sid);
    setBubbles([]);
    setLastOrder(null);
    void send({ type: 'text', text: 'bonjour' }, undefined, sid);
  }, [send]);

  const started = useRef(false);
  useEffect(() => {
    // Une seule fois au chargement.
    if (started.current) return;
    started.current = true;
    restart();
  }, [restart]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' });
  }, [bubbles, typing, lastOrder]);

  const choose = (bubble: Bubble, option: ButtonOption) => {
    setBubbles((b) => b.map((x) => (x.id === bubble.id ? { ...x, used: true } : x)));
    void send({ type: 'choice', id: option.id }, option.title);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || typing) return;
    setDraft('');
    void send({ type: 'text', text }, text);
  };

  return (
    <main className="flex min-h-dvh items-stretch justify-center bg-[#d1d7db] sm:items-center sm:py-6">
      <div className="relative flex h-dvh w-full max-w-md flex-col overflow-hidden bg-[#efeae2] shadow-xl sm:h-[820px] sm:rounded-[28px]">
        {/* En-tête façon WhatsApp */}
        <header className="flex items-center gap-3 bg-[#008069] px-3 py-2.5 text-white">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ffb74d] text-lg font-bold text-[#5d4037]">
            A
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 font-semibold">
              Chez Awa
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 fill-[#25d366]"
                aria-label="Compte professionnel"
              >
                <path d="M12 2l2.4 2.1 3.2-.3.9 3.1 2.8 1.6-1 3 1 3-2.8 1.6-.9 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.9-3.1-2.8-1.6 1-3-1-3 2.8-1.6.9-3.1 3.2.3z" />
                <path d="M10.6 15.2l-3-3 1.2-1.2 1.8 1.8 4.6-4.6 1.2 1.2z" className="fill-white" />
              </svg>
            </div>
            <div className="truncate text-xs text-white/80">
              {typing ? "en train d'écrire…" : 'Compte professionnel · assistant 24 h/24'}
            </div>
          </div>
          <button
            type="button"
            onClick={restart}
            className="rounded-full px-3 py-1.5 text-xs font-medium text-white/90 ring-1 ring-white/40 hover:bg-white/10"
          >
            Recommencer
          </button>
        </header>

        <div className="bg-[#fff3c4] px-4 py-1.5 text-center text-[11px] text-[#54656f]">
          Démonstration · commerce fictif · aucune vraie commande n'est passée
        </div>

        {/* Discussion */}
        <div ref={scroller} className="flex-1 space-y-1.5 overflow-y-auto px-3 py-3">
          {bubbles.map((bubble) => (
            <div
              key={bubble.id}
              className={bubble.from === 'me' ? 'flex justify-end' : 'flex justify-start'}
            >
              <div className="max-w-[85%]">
                <div
                  className={`rounded-lg px-2.5 pb-1 pt-1.5 shadow-sm ${
                    bubble.from === 'me'
                      ? 'rounded-tr-none bg-[#d9fdd3]'
                      : 'rounded-tl-none bg-white'
                  }`}
                >
                  <WaText text={bubble.reply.text} />
                  <div className="mt-0.5 text-right text-[11px] text-[#667781]">
                    {bubble.time}
                    {bubble.from === 'me' && <span className="ml-1 text-[#53bdeb]">✓✓</span>}
                  </div>
                  {bubble.reply.type === 'list' && (
                    <button
                      type="button"
                      onClick={() =>
                        bubble.reply.type === 'list' &&
                        setSheet({ bubbleId: bubble.id, reply: bubble.reply })
                      }
                      className="mt-1 flex w-full items-center justify-center gap-2 border-t border-[#e9edef] pt-2 pb-1 text-[15px] font-medium text-[#008069]"
                    >
                      <span aria-hidden>☰</span> {bubble.reply.button}
                    </button>
                  )}
                </div>
                {bubble.reply.type === 'buttons' && (
                  <div className="mt-1 grid gap-1">
                    {bubble.reply.buttons.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        disabled={typing}
                        onClick={() => choose(bubble, option)}
                        className="rounded-lg bg-white py-2 text-[15px] font-medium text-[#008069] shadow-sm active:bg-[#f0f2f5] disabled:opacity-60"
                      >
                        {option.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {typing && (
            <div className="flex justify-start">
              <div className="flex gap-1 rounded-lg rounded-tl-none bg-white px-3 py-3 shadow-sm">
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="h-2 w-2 animate-bounce rounded-full bg-[#8696a0]"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </div>
            </div>
          )}

          {lastOrder && (
            <div className="mx-auto my-3 max-w-[92%] rounded-xl border border-dashed border-[#008069] bg-white/90 p-3 text-[13px] text-[#111b21]">
              <div className="mb-1 font-semibold text-[#008069]">
                📲 Ce que reçoit le commerçant sur son téléphone :
              </div>
              <div className="font-semibold">🔔 Nouvelle commande {lastOrder.ref}</div>
              {lastOrder.lines.map((l) => (
                <div key={l.nom}>
                  • {l.qty} × {l.nom} — {fcfa(l.total)}
                </div>
              ))}
              <div>
                Livraison ({lastOrder.zone}) : {fcfa(lastOrder.livraison)}
              </div>
              <div className="font-semibold">Total : {fcfa(lastOrder.total)}</div>
              <div>📍 {lastOrder.adresse}</div>
            </div>
          )}

          {error && <div className="text-center text-xs text-red-600">{error}</div>}
        </div>

        {/* Saisie */}
        <form onSubmit={submit} className="flex items-center gap-2 bg-[#f0f2f5] px-2 py-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Écrire un message"
            maxLength={500}
            className="min-w-0 flex-1 rounded-full bg-white px-4 py-2.5 text-[15px] text-[#111b21] outline-none placeholder:text-[#8696a0]"
          />
          <button
            type="submit"
            disabled={!draft.trim() || typing}
            aria-label="Envoyer"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#008069] text-white disabled:opacity-50"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
              <path d="M2 21l21-9L2 3v7l15 2-15 2z" />
            </svg>
          </button>
        </form>

        {/* Liste WhatsApp (feuille du bas) */}
        {sheet && (
          <div
            className="absolute inset-0 z-10 flex items-end bg-black/40"
            onClick={() => setSheet(null)}
          >
            <div
              className="max-h-[75%] w-full overflow-y-auto rounded-t-2xl bg-white pb-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 flex items-center gap-3 border-b border-[#e9edef] bg-white px-4 py-3">
                <button
                  type="button"
                  onClick={() => setSheet(null)}
                  className="text-xl text-[#54656f]"
                  aria-label="Fermer"
                >
                  ×
                </button>
                <div className="font-semibold text-[#111b21]">{sheet.reply.button}</div>
              </div>
              {sheet.reply.sections.map((section) => (
                <div key={section.title}>
                  <div className="px-4 pt-3 pb-1 text-[13px] font-medium text-[#008069]">
                    {section.title}
                  </div>
                  {section.rows.map((row) => (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => {
                        const bubble = bubbles.find((b) => b.id === sheet.bubbleId);
                        setSheet(null);
                        if (bubble) choose(bubble, row);
                      }}
                      className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left active:bg-[#f0f2f5]"
                    >
                      <span>
                        <span className="block text-[15px] text-[#111b21]">{row.title}</span>
                        {row.description && (
                          <span className="block text-[13px] text-[#667781]">
                            {row.description}
                          </span>
                        )}
                      </span>
                      <span className="h-5 w-5 shrink-0 rounded-full border-2 border-[#8696a0]" />
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
