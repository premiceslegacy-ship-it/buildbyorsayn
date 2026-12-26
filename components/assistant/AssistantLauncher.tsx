"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ArrowLeft, ArrowUp, ArrowUpRight, BookOpen, Check, Copy, Download, KeyRound, Settings2, Square, Trash2, X } from "lucide-react";
import { CHATGPT_CONNECTOR_HELP, chatgptPrefill, claudeConnectorInstallUrl, claudePrefillUrl } from "@/lib/assistant/externalLinks";
import { ASSISTANT_STAGE_BY_BLOCK } from "@/lib/assistant/stages";
import styles from "./AssistantLauncher.module.css";

type ChapterContext = string | { id: string; title?: string; href?: string; stage?: string } | null;
type Source = { id: string; title: string; stage: string; href: string };
type Message = { role: "user" | "assistant"; content: string; sources?: Source[]; error?: string };
type AssistantState = { authenticated: boolean; available: boolean; connected: boolean; provider?: "openai" | "anthropic" | "openrouter" | null; tier?: string };

const STAGE_STARTERS: Record<string, string[]> = {
  "1": ["Aide-moi à choisir un métier à observer.", "Écris un premier message pour parler à quelqu'un du métier.", "Fais une carte du travail qui coince."],
  "5": ["Aide-moi à formuler une offre simple.", "Prépare une question pour une première conversation.", "Fais le plan d'un test d'offre."],
  "3": ["Fais une fiche claire de ce qu'il faut construire.", "Aide-moi à préciser pour qui c'est.", "Transforme mon idée en première page de cadrage."],
  "2": ["Aide-moi à choisir le minimum d'outils.", "Fais une carte des outils et de leur rôle.", "Dis-moi ce qui peut attendre dans ma stack."],
  "6": ["Découpe ma première version en étapes.", "Écris le plan de la première version utile.", "Aide-moi à vérifier ce qui doit marcher d'abord."],
  "4": ["Transforme ma méthode en skill .md.", "Aide-moi à décrire le travail avant l'IA.", "Fais une fiche que quelqu'un d'autre peut suivre."],
  "7": ["Fais un plan pour tester et corriger.", "Aide-moi à choisir quoi vérifier en premier.", "Écris une boucle simple pour ce travail."],
};
const DEFAULT_STARTERS = ["Aide-moi à choisir mon premier geste.", "Fais une carte simple du travail à faire.", "Prépare un message que je peux envoyer."];
const ERROR_COPY: Record<string, string> = {
  no_credit: "Tu n’as plus de crédit : recharge ton compte ou change de fournisseur.",
  key_revoked: "Ton fournisseur a refusé la clé : relie une nouvelle clé.",
  not_connected: "Relie un compte ou une clé pour répondre dans BUILD.",
  provider_rate_limited: "Ton fournisseur demande d'attendre un instant. Tu peux réessayer.",
  rate_limited: "Tu as envoyé plusieurs demandes. Attends un peu avant de réessayer.",
  stream_cut: "La réponse a été coupée avant la fin.",
  chapter_dump: "Je ne peux pas recopier un chapitre entier. Je peux en faire une fiche de travail originale.",
  content_unavailable: "Les chapitres ne sont pas disponibles pour le moment. Réessaie dans un instant.",
  provider_unavailable: "La réponse ne passe pas pour le moment. Réessaie ou continue dans Claude ou ChatGPT.",
  invalid_key: "Clé refusée : vérifie-la chez ton fournisseur.",
  invalid_key_format: "Cette clé ne correspond pas au fournisseur choisi.",
  unavailable: "La connexion n'est pas disponible pour le moment.",
};
const LOCAL_PREFIX = "build-assistant:v1:";
const PROVIDERS = { openai: "OpenAI", anthropic: "Anthropic", openrouter: "OpenRouter" };
type View = "ask" | "choose" | "connect" | "settings";

function chapterValue(chapter: ChapterContext): { id: string | null; title: string | null; href: string | null; stage: string; stageKey: string } {
  if (!chapter) return { id: null, title: null, href: null, stage: "BUILD", stageKey: "" };
  const id = typeof chapter === "string" ? chapter : chapter.id;
  const internalStage = id.match(/^b([1-7])-/u)?.[1] ?? "";
  const stageInput = typeof chapter === "string" ? "" : chapter.stage?.trim() ?? "";
  const stageKey = /^[1-7]$/u.test(stageInput)
    ? stageInput
    : Object.entries(ASSISTANT_STAGE_BY_BLOCK).find(([, name]) => name === stageInput)?.[0] ?? internalStage;
  const stage = ASSISTANT_STAGE_BY_BLOCK[stageKey] ?? (stageInput && !/^[1-7]$/u.test(stageInput) ? stageInput : "Comprendre");
  return {
    id,
    title: typeof chapter === "string" ? null : chapter.title ?? null,
    href: typeof chapter === "string" ? null : chapter.href ?? null,
    stage,
    stageKey,
  };
}

function safeText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function AssistantLauncher({ tier, userId, chapter = null }: { tier: string | null; userId: string; chapter?: ChapterContext }) {
  const currentChapter = useMemo(() => chapterValue(chapter), [chapter]);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("ask");
  const launcherRef = useRef<HTMLButtonElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const followThread = useRef(true);
  const [status, setStatus] = useState<AssistantState | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [apiProvider, setApiProvider] = useState<"openai" | "anthropic" | "openrouter">("openai");
  const [apiKey, setApiKey] = useState("");
  const [showKeyForm, setShowKeyForm] = useState(false);
  const [keyPending, setKeyPending] = useState(false);
  const [historyOwner, setHistoryOwner] = useState("");
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const requestRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLElement | null>(null);

  const starters = STAGE_STARTERS[currentChapter.stageKey] ?? DEFAULT_STARTERS;
  const mcpUrl = typeof window === "undefined" ? "" : new URL("/api/mcp", window.location.origin).toString();
  const claudeInstallUrl = mcpUrl ? claudeConnectorInstallUrl(mcpUrl) : "https://claude.ai/customize/connectors";
  const storageKey = `${LOCAL_PREFIX}${userId}`;
  const lastUserMessage = messages.filter((item) => item.role === "user").at(-1);
  const canChat = status?.available && status.connected;
  const chatting = Boolean(canChat && messages.length);
  const draftKey = `${storageKey}:draft`;
  const prompt = question.trim() || lastUserMessage?.content || starters[0];

  useEffect(() => {
    const request = new AbortController();
    void fetch("/api/assistant/status", { cache: "no-store", signal: request.signal })
      .then((response) => response.json() as Promise<AssistantState>)
      .then((data) => { if (!request.signal.aborted) setStatus(data); })
      .catch(() => {
        if (!request.signal.aborted) setStatus({ authenticated: false, available: false, connected: false });
      });
    return () => request.abort();
  }, [userId]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setMessages([]);
      if (new URLSearchParams(location.search).has("assistant")) {
        try {
          const draft = sessionStorage.getItem(draftKey);
          if (draft) {
            setQuestion(draft);
            setOpen(true);
            sessionStorage.removeItem(draftKey);
          }
        } catch { /* Session storage may be disabled. */ }
      }
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const parsed: unknown = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setMessages(parsed.filter((item): item is Message => Boolean(item) && typeof item === "object" &&
              ((item as Message).role === "user" || (item as Message).role === "assistant") &&
              typeof (item as Message).content === "string").slice(-40));
          }
        }
      } catch {
        setNotice("L’historique local n’a pas pu être lu.");
      }
      setHistoryOwner(storageKey);
    });
    return () => cancelAnimationFrame(frame);
  }, [storageKey, draftKey]);
  useEffect(() => {
    if (historyOwner !== storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages.slice(-40)));
    } catch {
      const frame = requestAnimationFrame(() => setNotice("L’historique n’a pas pu être gardé sur cet appareil."));
      return () => cancelAnimationFrame(frame);
    }
  }, [historyOwner, messages, storageKey]);

  useEffect(() => {
    if (!open) return;
    const viewport = window.visualViewport;
    const fit = () => {
      if (!viewport || !panelRef.current) return;
      panelRef.current.style.setProperty("--visible-height", `${viewport.height}px`);
      panelRef.current.style.setProperty("--keyboard", `${Math.max(0, innerHeight - viewport.offsetTop - viewport.height)}px`);
    };
    fit();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    return () => {
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
    };
  }, [open]);
  useEffect(() => {
    if (open && threadRef.current && followThread.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [messages, view, open, chatting]);
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;
    const previousFocus = launcherRef.current;
    const selector = "button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex='-1'])";
    const getFocusable = () => Array.from(panel.querySelectorAll<HTMLElement>(selector)).filter((element) => element.getClientRects().length > 0);
    panel.focus({ preventScroll: true });
    const trapTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = getFocusable();
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first || !last) {
        event.preventDefault();
        panel.focus();
      } else if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement) || document.activeElement === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", trapTab);
    return () => {
      document.removeEventListener("keydown", trapTab);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [open]);

  useEffect(() => () => requestRef.current?.abort(), []);
  const switchView = (next: View) => {
    setView(next);
    setShowKeyForm(false);
    setApiKey("");
    setError("");
    setNotice("");
    panelRef.current?.focus({ preventScroll: true });
  };
  const close = () => {
    setOpen(false);
    setApiKey("");
    setShowKeyForm(false);
    setView("ask");
  };

  const addPrompt = (text: string) => {
    setQuestion(text);
    setError("");
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const connect = async () => {
    setError("");
    try {
      const response = await fetch("/api/assistant/oauth/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const data = await response.json() as { authorizationUrl?: string; error?: string };
      if (!response.ok || !data.authorizationUrl) {
        setError(ERROR_COPY[data.error ?? ""] ?? "La connexion OpenRouter n'a pas démarré. Réessaie.");
        return;
      }
      try { sessionStorage.setItem(draftKey, prompt); } catch { /* OAuth remains available without storage. */ }
      window.location.assign(data.authorizationUrl);
    } catch {
      setError("La connexion OpenRouter n'a pas démarré. Réessaie.");
    }
  };
  const saveApiKey = async () => {
    if (keyPending || !status?.available || !apiKey.trim()) return;
    setError("");
    setNotice("");
    setKeyPending(true);
    try {
      const response = await fetch("/api/assistant/key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: apiProvider, key: apiKey.trim() }),
      });
      const data = await response.json().catch(() => ({})) as { connected?: boolean; provider?: AssistantState["provider"]; error?: string };
      if (!response.ok || !data.connected || !data.provider) {
        setError(ERROR_COPY[data.error ?? ""] ?? ERROR_COPY.unavailable);
        return;
      }
      const providerLabel = PROVIDERS[data.provider];
      setView("ask");
      setApiKey("");
      setShowKeyForm(false);
      setStatus((current) => current ? { ...current, connected: true, provider: data.provider } : current);
      setNotice(`Clé reliée. Chaque réponse utilise ton crédit ${providerLabel}.`);
    } catch {
      setError(ERROR_COPY.unavailable);
    } finally {
      setKeyPending(false);
    }
  };
  const disconnect = async () => {
    try {
      const response = await fetch("/api/assistant/disconnect", { method: "POST" });
      if (response.ok) {
        setStatus((current) => current ? { ...current, connected: false, provider: null } : current);
        setApiKey("");
        setView("ask");
        setNotice("BUILD a oublié la clé. Pour la révoquer, passe chez ton fournisseur.");
      } else setError("La déconnexion n'a pas abouti. Réessaie.");
    } catch {
      setError("La déconnexion n'a pas abouti. Réessaie.");
    }
  };

  const send = async (retry = false) => {
    const text = retry ? lastUserMessage?.content ?? "" : question.trim();
    if (!text || pending) return;
    if (!canChat) {
      switchView("choose");
      return;
    }
    followThread.current = true;
    setNotice("");
    const base = retry && messages.at(-1)?.role === "assistant" ? messages.slice(0, -1) : messages;
    const nextMessages: Message[] = [...base, ...(retry ? [] : [{ role: "user" as const, content: text }]), { role: "assistant", content: "" }];
    setMessages(nextMessages);
    setQuestion("");
    setError("");
    setPending(true);
    const controller = new AbortController();
    requestRef.current = controller;
    try {
      const response = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "text/event-stream, application/json" },
        body: JSON.stringify({
          chapterId: currentChapter.id,
          history: nextMessages.filter((message) => message.content).slice(-8).map(({ role, content }) => ({ role, content: content.slice(-1_500) })),
        }),
        signal: controller.signal,
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({})) as { error?: string };
        const code = data.error ?? "provider_unavailable";
        setError(ERROR_COPY[code] ?? ERROR_COPY.provider_unavailable);
        if (code === "key_revoked" || code === "not_connected") {
          setStatus((current) => current ? { ...current, connected: false, provider: null } : current);
          setQuestion(text);
          setView("choose");
        }
        setMessages((current) => current.at(-1)?.role === "assistant" && !current.at(-1)?.content ? current.slice(0, -1) : current);
        return;
      }
      if (!response.body) throw new Error("stream_unavailable");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let completed = false;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/gu, "\n");
        let separator = buffer.indexOf("\n\n");
        while (separator >= 0) {
          const frame = buffer.slice(0, separator);
          buffer = buffer.slice(separator + 2);
          const eventName = frame.split("\n").find((line) => line.startsWith("event:"))?.slice(6).trim();
          const dataLine = frame.split("\n").find((line) => line.startsWith("data:"))?.slice(5).trim();
          if (dataLine) {
            const eventData: unknown = JSON.parse(dataLine);
            if (eventName === "sources" && Array.isArray(eventData)) {
              const sourceList = eventData as Source[];
              setMessages((current) => current.map((item, index) => index === current.length - 1 ? { ...item, sources: sourceList } : item));
            } else if (eventName === "delta" && eventData && typeof eventData === "object" && "text" in eventData) {
              const delta = safeText(eventData.text);
              if (delta) setMessages((current) => current.map((item, index) => index === current.length - 1 ? { ...item, content: item.content + delta } : item));
            } else if (eventName === "error") {
              setError(ERROR_COPY.stream_cut);
              completed = true;
            } else if (eventName === "done") completed = true;
          }
          separator = buffer.indexOf("\n\n");
        }
      }
      if (!completed) setError(ERROR_COPY.stream_cut);
    } catch (caught) {
      if ((caught as Error).name === "AbortError") {
        setNotice("Tu as arrêté la réponse.");
        setError(ERROR_COPY.stream_cut);
        setMessages((current) => current.at(-1)?.role === "assistant" && !current.at(-1)?.content ? current.slice(0, -1) : current);
      } else setError(ERROR_COPY.provider_unavailable);
    } finally {
      requestRef.current = null;
      setPending(false);
    }
  };

  const stop = () => requestRef.current?.abort();
  const clearConversation = () => {
    requestRef.current?.abort();
    setMessages([]);
    setView("ask");
    setQuestion("");
    setError("");
    setNotice("La conversation a été effacée de cet appareil.");
    try { localStorage.removeItem(storageKey); } catch { /* storage may be unavailable */ }
  };

  const continueInClaude = (prompt: string) => claudePrefillUrl({ question: prompt, chapterTitle: currentChapter.title });
  const continueInChatGPT = (question: string) => chatgptPrefill({ question, chapterTitle: currentChapter.title });
  const copyText = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(index);
      window.setTimeout(() => setCopied(null), 1_800);
    } catch {
      setNotice("La copie n'a pas abouti. Sélectionne le texte pour le copier.");
    }
  };
  const downloadMarkdown = (text: string, index: number) => {
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `reponse-build-${index + 1}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const composer = <form className={styles.composer} onSubmit={(event) => { event.preventDefault(); void send(); }}>
    <textarea ref={inputRef} aria-label="Ta question pour l’assistant BUILD" value={question} onChange={(event) => setQuestion(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void send(); }
      }} maxLength={4000} rows={chatting ? 2 : 3} placeholder={chatting ? "Ta réponse…" : "Qu’est-ce qui coince ?"} />
    {pending ? <button type="button" aria-label="Arrêter" onClick={stop}><Square size={16} fill="currentColor" /></button> :
      <button type="submit" aria-label="Envoyer" disabled={!question.trim() || !status}><ArrowUp /></button>}
  </form>;
  const externalChoices = <div className={styles.choices}>
    <button type="button" onClick={() => {
      const route = continueInChatGPT(prompt);
      void copyText(route.prompt, -1);
      window.open(route.url, "_blank", "noopener,noreferrer");
    }}>
      <Image src="/logos3d/openai.png" alt="" width={64} height={64} unoptimized />
      {copied === -1 ? "Copié" : "ChatGPT"}
    </button>
    <a href={continueInClaude(prompt)} target="_blank" rel="noreferrer">
      <Image src="/logos3d/claude.png" alt="" width={64} height={64} unoptimized />Claude
    </a>
    {view === "choose" && status?.available ? <button type="button" onClick={() => switchView("connect")}>
      <Image src="/mcp/build-logo-192.png" alt="" width={64} height={64} unoptimized />Ici, dans BUILD
    </button> : null}
  </div>;
  const connectors = <details className={styles.details}>
    <summary>Installer le connecteur BUILD</summary>
    <p>Le connecteur donne accès aux chapitres de ton offre. Le lien d’installation ne contient pas ta question.</p>
    <a href={claudeInstallUrl} target="_blank" rel="noreferrer">Ajouter BUILD dans Claude <ArrowUpRight /></a>
    <a href={CHATGPT_CONNECTOR_HELP} target="_blank" rel="noreferrer">Configurer ChatGPT <ArrowUpRight /></a>
  </details>;
  const errorBlock = error ? <div className={styles.error} role="alert">
    {error}
    {canChat && lastUserMessage && !pending && view === "ask" && error !== ERROR_COPY.chapter_dump ? <>
      {error === ERROR_COPY.no_credit ? <button type="button" onClick={() => { setQuestion(prompt); switchView("choose"); }}>Changer de fournisseur</button>
        : <button type="button" onClick={() => void send(true)}>Réessayer</button>}
    </> : null}
  </div> : null;
  const title = view === "choose" ? "Qui te répond ?" : view === "connect" ? "Ici, dans BUILD" : view === "settings" ? "Réglages" : chatting ? "Assistant BUILD" : "On fait quoi, là ?";
  return (
    <div className={styles.root} data-assistant="build" data-tier={tier ?? "unknown"} data-reader={chapter ? "true" : undefined}>
      <button ref={launcherRef} className={styles.launcher} type="button" aria-label={open ? "Fermer l’assistant" : "Assistant BUILD"} aria-expanded={open} aria-controls="build-assistant-panel" onClick={() => setOpen(true)}>
        <span className={styles.orb} aria-hidden="true" />
      </button>
      {open ? createPortal(<div className={styles.root} data-assistant="build">
        <button className={styles.backdrop} type="button" aria-hidden="true" tabIndex={-1} onClick={close} />
        <section className={styles.panel} id="build-assistant-panel" ref={panelRef} role="dialog" aria-modal="true" tabIndex={-1} aria-labelledby="build-assistant-title"
          data-welcome={view === "ask" && !chatting || undefined} onKeyDown={(event) => { if (event.key === "Escape") { event.stopPropagation(); close(); } }}>
          <header className={styles.header}>
            {view !== "ask" ? <button type="button" aria-label="Retour" onClick={() => switchView(view === "connect" ? "choose" : "ask")}><ArrowLeft /></button> : null}
            <span className={styles.orb} aria-hidden="true" />
            <h2 id="build-assistant-title">{title}</h2>
            {view === "ask" && (canChat || messages.length > 0) ? <button type="button" aria-label="Réglages" disabled={pending} onClick={() => switchView("settings")}><Settings2 /></button> : null}
            <button type="button" aria-label="Fermer l’assistant" onClick={close}><X /></button>
          </header>
          {view === "ask" && chatting ? <>
            <div className={styles.thread} ref={threadRef} role="log" aria-label="Conversation" aria-live="polite"
              onScroll={(event) => { const node = event.currentTarget; followThread.current = node.scrollHeight - node.clientHeight - node.scrollTop < 48; }}>
              {messages.map((message, index) => {
                const streaming = pending && index === messages.length - 1;
                return <article className={message.role === "user" ? styles.userMessage : styles.answer} key={`${index}-${message.role}`} aria-label={message.role === "user" ? "Toi" : "BUILD"}>
                  {message.content.replace(/ (?=[?;!:»])/gu, "\u00a0").replace(/« /gu, "«\u00a0") || (streaming ? <span className={styles.thinking}>Je cherche le bon passage…</span> : null)}
                  {message.role === "assistant" && message.content && !streaming ? <>
                    <div className={styles.actions}>
                      <button type="button" onClick={() => void copyText(message.content, index)}>{copied === index ? <><Check />Copié</> : <><Copy />Copier</>}</button>
                      <button type="button" onClick={() => downloadMarkdown(message.content, index)}><Download />Télécharger</button>
                    </div>
                    {message.sources?.length ? <ul className={styles.citations} aria-label="Chapitres consultés">{message.sources.map((source) => <li key={source.id}>
                      <a href={source.href}><BookOpen /><span><small>{source.stage}</small>{source.title}</span><ArrowUpRight /></a>
                    </li>)}</ul> : null}
                  </> : null}
                </article>;
              })}
            </div>
            {errorBlock}
            {composer}
          </> : <div className={styles.body} key={view}>
            {view === "ask" ? <>
              {composer}
              <div className={styles.starters} aria-label="Idées pour démarrer">
                {starters.map((starter) => <button key={starter} type="button" onClick={() => addPrompt(starter)}>{starter}<ArrowUpRight /></button>)}
              </div>
            </> : view === "choose" ? <>
              <p className={styles.userMessage}>{prompt}</p>
              {externalChoices}
              <p className={styles.note}>Colle la question copiée dans ChatGPT. Claude la reçoit dans son lien, avec le titre du chapitre.</p>
              <p className={styles.note}>Le texte du chapitre reste dans BUILD. Évite les données confidentielles.</p>
              {connectors}
            </> : view === "connect" && status?.available ? <>
              <p className={styles.userMessage}>{prompt}</p>
              <p>Chaque réponse utilise ton crédit {showKeyForm ? PROVIDERS[apiProvider] : "OpenRouter"}.</p>
              {!showKeyForm ? <button type="button" className={styles.primary} onClick={() => void connect()}><Image src="/logos3d/openrouter.png" alt="" width={36} height={36} unoptimized />Relier OpenRouter</button> : null}
              <button type="button" className={styles.row} aria-expanded={showKeyForm} onClick={() => { setShowKeyForm(!showKeyForm); setError(""); setApiKey(""); }}><KeyRound />{showKeyForm ? "Revenir à OpenRouter" : "J’ai une clé"}</button>
              {showKeyForm ? <form className={styles.keyForm} onSubmit={(event) => { event.preventDefault(); void saveApiKey(); }}>
                <label>Fournisseur<select value={apiProvider} onChange={(event) => { setApiProvider(event.target.value as typeof apiProvider); setApiKey(""); setError(""); }}>
                  {Object.entries(PROVIDERS).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                </select></label>
                <label>Clé API personnelle<input type="password" autoComplete="new-password" spellCheck={false} value={apiKey} onChange={(event) => setApiKey(event.target.value)} /></label>
                <button className={styles.primary} type="submit" disabled={keyPending || !apiKey.trim()}>{keyPending ? "Vérification…" : "Relier ma clé"}</button>
              </form> : null}
              <details className={styles.details}><summary>En savoir plus</summary>
                <p>La clé créée par OpenRouter est plafonnée à 5 $ et expire après 30 jours. Tu peux modifier ces réglages ou révoquer la clé chez OpenRouter.</p>
                <p>BUILD vérifie ta clé puis la garde chiffrée dans un cookie protégé, jamais dans l’historique.</p>
              </details>
            </> : <>
              {canChat ? <>
                <p className={styles.note}>Chaque réponse utilise ton crédit {status?.provider ? PROVIDERS[status.provider] : "chez ton fournisseur"}.</p>
                <button type="button" className={styles.row} onClick={() => switchView("choose")}><Settings2 />Changer de fournisseur</button>
                <button type="button" className={styles.row} onClick={() => void disconnect()}><KeyRound />Oublier ma clé</button>
              </> : null}
              {messages.length > 0 ? <button type="button" className={styles.row} onClick={clearConversation}><Trash2 />Effacer la conversation sur cet appareil</button> : null}
              <details className={styles.details}><summary>Continuer dans Claude ou ChatGPT</summary>
                <p>Seuls ta question et le titre du chapitre sont transmis. Évite les données confidentielles. Dans ChatGPT, colle la question copiée.</p>
                {externalChoices}
              </details>
              {connectors}
            </>}
            {errorBlock}
          </div>}
          {notice ? <p className={styles.notice} role="status">{notice}</p> : null}
        </section>
      </div>, document.body) : null}
    </div>
  );
}
