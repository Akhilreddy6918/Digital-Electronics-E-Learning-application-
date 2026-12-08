import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  Sparkles,
  RotateCcw,
  BookOpen,
  Cpu,
  AlertCircle,
  Loader2,
  Copy,
  Check,
  MessageSquare,
} from 'lucide-react';
import { useLearning } from '../contexts/LearningContext';
import { UnitId } from '../types/digitalElectronics';
import { searchClientCourseNotes } from '../lib/clientCourseReference';
import bitmojiAvatar from '../assets/images/ai_bitmoji_helper_1796715701862.jpg';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isStreaming?: boolean;
  error?: boolean;
  failedQuestion?: string;
  isCourseReference?: boolean;
  noticeText?: string;
}

const STARTER_PROMPTS = [
  'What are Logic Gates? Give truth tables & Universal NAND/NOR realization',
  'Explain BJT vs MOSFET biasing and small-signal amplifier operation',
  'How does an Op-Amp (741) work in Inverting & Non-Inverting modes?',
  'Explain Nyquist Sampling Theorem, Fourier & Z-Transforms in Signals/DSP',
  'Compare 8085, 8086 Microprocessors and 8051 Microcontroller architectures',
  'Explain AM, FM, PCM & BPSK/QPSK modulation for ECE Communication Systems',
];

function FormattedAiText({ text }: { text: string }) {
  const blocks = text.split(/(```[\s\S]*?```)/g);

  const renderInline = (line: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={idx} className="font-semibold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return (
          <code
            key={idx}
            className="px-1.5 py-0.5 bg-[#050E24] text-sky-300 border border-blue-800/60 rounded font-mono text-[11px]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-2 text-[13px] leading-relaxed text-blue-100/90">
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z]+\n/, '');
          return (
            <pre
              key={bIdx}
              className="p-3 rounded-lg bg-[#040B1B] text-sky-200 font-mono text-[11px] overflow-x-auto leading-snug border border-blue-800/70"
            >
              <code>{inner}</code>
            </pre>
          );
        }

        const lines = block.split('\n');
        return (
          <div key={bIdx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lIdx} className="h-1" />;

              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={lIdx} className="text-xs font-bold text-sky-300 pt-1">
                    {renderInline(trimmed.slice(4))}
                  </h4>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h3 key={lIdx} className="text-sm font-bold text-white pt-1.5">
                    {renderInline(trimmed.slice(3))}
                  </h3>
                );
              }
              if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-sky-400 font-bold mt-0.5">•</span>
                    <span className="flex-1">{renderInline(trimmed.slice(2))}</span>
                  </div>
                );
              }
              return <p key={lIdx}>{renderInline(trimmed)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

export const AiTutorDrawer: React.FC = () => {
  const {
    isAiTutorOpen,
    closeAiTutor,
    aiTutorContext,
    recordAiQuestionAsked,
  } = useLearning();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Hello! I am your **All-Subject ECE & Digital Electronics AI Tutor**. Ask me ANY question an ECE student faces—Digital Electronics, Analog/Op-Amps, BJT/MOSFET, Signals & DSP, Control Systems, Communications, 8085/8086/8051/Embedded, VLSI/Verilog, Networks, Coding, Labs, Projects, or GATE/Exams.',
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState<boolean>(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (aiTutorContext.prefillQuestion) {
      setInput(aiTutorContext.prefillQuestion);
    }
  }, [aiTutorContext.prefillQuestion, isAiTutorOpen]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAiTutorOpen]);

  if (!isAiTutorOpen) return null;

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const assistantId = `m_${Date.now() + 1}`;
    const placeholderMsg: ChatMessage = {
      id: assistantId,
      role: 'model',
      text: '',
      isStreaming: true,
    };

    const historyToSend = messages
      .filter((m) => m.id !== 'welcome' && !m.error && m.text.trim().length > 0)
      .slice(-12)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    setInput('');
    setIsSending(true);

    // Record into Student Progress Tracking
    const unitGuess: UnitId =
      aiTutorContext.unitTitle?.includes('2')
        ? 'unit-2'
        : aiTutorContext.unitTitle?.includes('3')
        ? 'unit-3'
        : aiTutorContext.unitTitle?.includes('4')
        ? 'unit-4'
        : aiTutorContext.unitTitle?.includes('5')
        ? 'unit-5'
        : 'unit-1';
    void recordAiQuestionAsked(unitGuess, trimmed);

    const payloadBody = (stream: boolean) =>
      JSON.stringify({
        message: trimmed,
        history: historyToSend,
        context: {
          activeView: aiTutorContext.activeView,
          unitTitle: aiTutorContext.unitTitle,
          topic: aiTutorContext.topic,
          circuitName: aiTutorContext.circuitName,
        },
        stream,
      });

    const showStaticReferenceFallback = (notice?: string) => {
      const refText = searchClientCourseNotes(trimmed);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                text: refText,
                error: false,
                isStreaming: false,
                isCourseReference: true,
                failedQuestion: trimmed,
                noticeText: notice,
              }
            : m
        )
      );
    };

    try {
      const response = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payloadBody(true),
      });

      const contentType = response.headers.get('content-type') || '';

      if (!response.ok) {
        let errorMessage = `Request failed (${response.status})`;
        let hasJsonError = false;
        let serverFallbackRef = '';
        try {
          const errJson = await response.json();
          if (errJson?.error) {
            errorMessage = String(errJson.error);
            hasJsonError = true;
          }
          if (typeof errJson?.fallbackReference === 'string' && errJson.fallbackReference.trim()) {
            serverFallbackRef = errJson.fallbackReference;
          }
        } catch {
          // non-JSON response (such as static-host HTML 404 page)
        }

        // If static hosting URL lacks the Express backend (/api/ai-tutor returns HTML 404),
        // seamlessly answer from the built-in ECE & Digital Electronics Reference.
        if (response.status === 404 && !hasJsonError) {
          showStaticReferenceFallback(
            'Static URL preview active (no backend). Showing built-in ECE Study Reference — open the Development App URL or publish the Node server for Live AI.'
          );
          setIsSending(false);
          return;
        }

        // For transient upstream Gemini 503/429 high-demand spikes, display the honest upstream status notice
        // alongside the verified ECE Study Reference answer + Retry Live AI button so the student is never blocked.
        if (response.status === 503 || response.status === 429) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    text: serverFallbackRef || searchClientCourseNotes(trimmed),
                    error: false,
                    isStreaming: false,
                    isCourseReference: true,
                    failedQuestion: trimmed,
                    noticeText: `${errorMessage} Showing verified ECE Study Reference while Gemini models recover.`,
                  }
                : m
            )
          );
          setIsSending(false);
          return;
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  text: errorMessage,
                  isStreaming: false,
                  error: true,
                  failedQuestion: trimmed,
                }
              : m
          )
        );
        setIsSending(false);
        return;
      }

      if (contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            const cleaned = line.trim();
            if (!cleaned.startsWith('data:')) continue;
            const jsonStr = cleaned.slice(5).trim();
            if (!jsonStr) continue;
            try {
              const payload = JSON.parse(jsonStr);
              if (payload.error) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? { ...m, text: String(payload.error), isStreaming: false, error: true, failedQuestion: trimmed }
                      : m
                  )
                );
                setIsSending(false);
                return;
              }
              if (payload.text) {
                accumulated += payload.text;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, text: accumulated } : m
                  )
                );
              }
              if (payload.done) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, isStreaming: false } : m
                  )
                );
              }
            } catch {
              // ignore partial chunk parse errors
            }
          }
        }

        if (!accumulated.trim()) {
          // Automatic non-streaming fallback if stream closed empty before first token
          const fallbackRes = await fetch('/api/ai-tutor', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payloadBody(false),
          });
          if (fallbackRes.ok) {
            const fallbackJson = await fallbackRes.json();
            if (fallbackJson?.answer) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, text: String(fallbackJson.answer), isStreaming: false }
                    : m
                )
              );
              setIsSending(false);
              return;
            }
          }
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  text: accumulated || 'No response received. Please retry.',
                  isStreaming: false,
                }
              : m
          )
        );
      } else {
        const data = await response.json();
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, text: data.answer || '', isStreaming: false }
              : m
          )
        );
      }
    } catch (error: unknown) {
      // Retry once non-streaming in case SSE streaming was interrupted by a proxy
      try {
        const retryRes = await fetch('/api/ai-tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payloadBody(false),
        });
        if (retryRes.ok) {
          const retryJson = await retryRes.json();
          if (retryJson?.answer) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, text: String(retryJson.answer), isStreaming: false }
                  : m
              )
            );
            setIsSending(false);
            return;
          }
        } else if (retryRes.status === 404) {
          showStaticReferenceFallback(
            'Static URL preview active (no backend). Showing built-in ECE Study Reference.'
          );
          setIsSending(false);
          return;
        } else if (retryRes.status === 503 || retryRes.status === 429) {
          let errNotice = 'Gemini AI models are currently busy with high demand.';
          let serverRef = '';
          try {
            const errJson = await retryRes.json();
            if (errJson?.error) errNotice = String(errJson.error);
            if (typeof errJson?.fallbackReference === 'string') serverRef = errJson.fallbackReference;
          } catch {
            // ignore
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    text: serverRef || searchClientCourseNotes(trimmed),
                    error: false,
                    isStreaming: false,
                    isCourseReference: true,
                    failedQuestion: trimmed,
                    noticeText: `${errNotice} Showing verified ECE Study Reference while Gemini models recover.`,
                  }
                : m
            )
          );
          setIsSending(false);
          return;
        }
      } catch {
        // proceed to display original error
      }

      const msg =
        error instanceof Error
          ? error.message
          : 'Network error communicating with AI Tutor.';
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                text: msg,
                isStreaming: false,
                error: true,
                failedQuestion: trimmed,
              }
            : m
        )
      );
    } finally {
      setIsSending(false);
    }
  };

  const loadCourseReference = async (msgId: string, question: string) => {
    let contentText = '';
    try {
      const res = await fetch('/api/course-reference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: question }),
      });
      if (res.ok) {
        const data = (await res.json()) as { content?: string };
        if (data.content) contentText = data.content;
      }
    } catch {
      // fall through to local client course reference
    }

    if (!contentText) {
      contentText = searchClientCourseNotes(question);
    }

    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId
          ? {
              ...m,
              text: contentText,
              error: false,
              isStreaming: false,
              isCourseReference: true,
            }
          : m
      )
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#020714]/70 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-[#071430] h-full flex flex-col border-l border-blue-800/70 shadow-2xl text-slate-100">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-blue-800/60 bg-[#050E24] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-blue-600 border border-sky-400/60 flex items-center justify-center shrink-0">
              {!avatarFailed ? (
                <img
                  src={bitmojiAvatar}
                  alt="AI Helper Bitmoji"
                  onError={() => setAvatarFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Sparkles className="w-4 h-4 text-white" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white truncate">
                AI Study Helper &amp; Tutor
              </h2>
              <div className="flex items-center gap-1.5 text-[11px] text-blue-200/80 truncate">
                <span>24/7 Concept &amp; Exam Doubt Solver</span>
                {aiTutorContext.unitTitle && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-sky-300 truncate">{aiTutorContext.unitTitle}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                setMessages([
                  {
                    id: 'welcome',
                    role: 'model',
                    text: 'Chat cleared. Ask ANY ECE engineering, Digital Electronics, Analog, Signals, Communications, VLSI, Microprocessor, Coding, or Exam question!',
                  },
                ])
              }
              className="p-2 text-blue-300 hover:text-white hover:bg-[#0D2149] rounded-lg transition-colors cursor-pointer"
              title="Reset Conversation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={closeAiTutor}
              className="p-2 text-blue-300 hover:text-white hover:bg-[#0D2149] rounded-lg transition-colors cursor-pointer"
              title="Close AI Tutor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Context Bar */}
        {(aiTutorContext.circuitName || aiTutorContext.topic) && (
          <div className="px-5 py-2 bg-[#061129] border-b border-blue-800/60 flex items-center gap-2 text-xs text-sky-300">
            <Cpu className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="truncate">
              Context: {aiTutorContext.circuitName || aiTutorContext.topic}
            </span>
          </div>
        )}

        {/* Messages Thread */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#040B1B]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[90%] rounded-xl px-4 py-3 text-sm ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white shadow-md'
                    : msg.error
                    ? 'bg-rose-950/60 border border-rose-500/40 text-rose-200'
                    : 'bg-[#0B1B3B] border border-blue-800/60 text-blue-100'
                }`}
              >
                {msg.role === 'user' ? (
                  <p className="text-[13px] leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                ) : msg.error ? (
                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span>{msg.text}</span>
                    </div>
                    {msg.failedQuestion && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          disabled={isSending}
                          onClick={() => void sendQuestion(msg.failedQuestion!)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-[11px] transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Retry AI</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void loadCourseReference(msg.id, msg.failedQuestion!)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#061129] hover:bg-[#112856] border border-blue-700/70 text-sky-200 font-semibold text-[11px] transition-colors cursor-pointer"
                        >
                          <BookOpen className="w-3 h-3 text-sky-400" />
                          <span>View Course Study Notes</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : msg.text ? (
                  <div className="space-y-2.5">
                    {msg.noticeText && (
                      <div className="px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-200 flex items-start gap-2 leading-snug">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                        <span>{msg.noticeText}</span>
                      </div>
                    )}
                    <FormattedAiText text={msg.text} />
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-sky-300">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
                    <span>Solving your question...</span>
                  </div>
                )}

                {msg.role === 'model' && msg.text && !msg.isStreaming && !msg.error && (
                  <div className="mt-2 pt-2 border-t border-blue-800/50 flex items-center justify-between gap-2 text-[11px] text-blue-300/70">
                    <span>
                      {msg.isCourseReference
                        ? 'ECE & Digital Electronics Study Reference'
                        : 'AI Tutor Response'}
                    </span>
                    <div className="flex items-center gap-3 shrink-0">
                      {msg.isCourseReference && msg.failedQuestion && (
                        <button
                          type="button"
                          disabled={isSending}
                          onClick={() => void sendQuestion(msg.failedQuestion!)}
                          className="inline-flex items-center gap-1 text-sky-300 hover:text-white transition-colors cursor-pointer"
                          title="Retry on Live AI Server"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Retry Live AI</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Quick Starter Prompts */}
          {messages.length <= 1 && (
            <div className="pt-2 space-y-2">
              <span className="text-xs font-semibold text-blue-300/80 block">
                Popular student questions:
              </span>
              <div className="space-y-1.5">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendQuestion(prompt)}
                    className="w-full text-left px-3.5 py-2.5 rounded-lg bg-[#0B1B3B] hover:bg-[#122958] border border-blue-800/60 hover:border-sky-400/60 text-xs text-blue-100 font-medium transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-blue-800/60 bg-[#071430] space-y-2"
        >
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendQuestion(input);
                }
              }}
              placeholder="Ask ANY ECE or Digital Electronics question (circuits, signals, VLSI, 8086, coding, exams)..."
              className="flex-1 resize-none px-3.5 py-2.5 text-sm bg-[#050E24] border border-blue-800/70 rounded-xl text-white placeholder-blue-300/45 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-400"
              disabled={isSending}
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="px-4 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
            >
              {isSending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>Ask AI</span>
            </button>
          </div>
          <div className="flex items-center justify-between text-[11px] text-blue-300/70 px-1">
            <span>Press Enter to send · Shift+Enter for new line</span>
            <span className="inline-flex items-center gap-1">
              <BookOpen className="w-3 h-3" />
              <span>All ECE Subjects · JNTUH R18/R22</span>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
};
