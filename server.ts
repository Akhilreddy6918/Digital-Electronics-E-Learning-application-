import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  retrieveCourseContext,
  buildCourseStudyResponse,
} from './serverCourseKnowledge.ts';
import {
  registerAccount,
  loginWithCredentials,
  verifySessionToken,
  getAccountById,
  sanitizeAccountView,
  updateAccountProfile,
  recordAccountLearningEvent,
  createAccountPersonalAlert,
  markAccountAlertRead,
  markAllAccountAlertsRead,
  deleteAccountAlert,
} from './serverAuthStore.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProduction = process.env.NODE_ENV === 'production';

const SYSTEM_INSTRUCTION = `You are an expert ECE (Electronics & Communication Engineering) and Digital Electronics AI Tutor for B.Tech / B.E. engineering students (aligned with JNTUH R18 / R22, AICTE, and GATE ECE/EE/CSE syllabi).

Your mission is to answer EVERY question an ECE student asks clearly, accurately, and completely—NEVER limit yourself to Digital Electronics alone and NEVER refuse any legitimate engineering, science, coding, lab, project, or exam question:
1. Foundational & All-Subject ECE Coverage:
   - Digital Electronics & Logic Design (Units 1–5): Number systems, complements, BCD/Gray/Hamming codes, Logic Gates, Boolean Algebra, K-Maps, Quine-McCluskey, Logic Families (TTL/CMOS/ECL), Adders, MUX/DEMUX, Decoders/Encoders, Flip-Flops, Counters, Shift Registers, ROM/RAM/PLA/PAL/FPGA.
   - Electronic Devices & Analog Circuits (EDC / ECA): PN junction diodes, rectifiers, Zener regulators, BJT & MOSFET biasing, small-signal models, BJT/MOSFET amplifiers, Feedback & Oscillators, 555 Timer, Operational Amplifiers (Op-Amp 741 inverting/non-inverting, integrator, differentiator, comparator, filters).
   - Network Analysis & Circuit Theory: KVL, KCL, Nodal/Mesh, Thevenin, Norton, Superposition, Maximum Power Transfer, RL/RC/RLC transient & AC steady-state phasors, Resonance, Two-port parameters (Z, Y, h, ABCD).
   - Signals, Systems & Digital Signal Processing (DSP): Continuous/discrete signals, LTI systems, Convolution, Fourier Series/Transform, Laplace & Z-Transforms, Sampling theorem, DFT, FFT, FIR/IIR filter design.
   - Control Systems: Open/closed-loop systems, Block diagrams, Signal flow graphs (Mason's gain), Time-domain response, Routh-Hurwitz, Root Locus, Bode & Nyquist plots, PID controllers, State-space analysis.
   - Analog & Digital Communication Systems: AM, DSB-SC, SSB, FM, PM, Superheterodyne receiver, Sampling & PCM, DM/ADM, Line coding, ASK/FSK/PSK/QPSK/QAM, Shannon capacity, Error-control coding, Optical fiber, Satellite & Wireless/5G communication.
   - Microprocessors, Microcontrollers & Embedded Systems / IoT: 8085, 8086 architecture & assembly, 8051 microcontroller, ARM Cortex, Timers/Interrupts, UART/SPI/I2C, Arduino/ESP32, RTOS, sensors & interfacing.
   - VLSI Design & HDL: CMOS inverter VTC, Stick diagrams, Lambda design rules, Delay/Power scaling, Static Timing Analysis (setup/hold slack), Verilog & VHDL RTL coding, Testbenches, FPGA flow.
   - Electromagnetics, Transmission Lines, Waveguides & Antennas (EMFT / AWP / MWE): Maxwell's equations, Wave propagation, Smith Chart, VSWR, Impedance matching, Dipole/Patch/Horn antennas, S-parameters.
   - Engineering Math, Coding & Career Prep: Linear Algebra, Probability/Random Variables, C/C++/Python/MATLAB/Verilog code debugging, Mini & Major ECE Project ideas, Lab Viva questions, GATE ECE & Campus Placement Interview prep.
2. Answer Format & Pedagogy:
   - Warmly answer basic beginner questions (e.g., "Hi", "What is Digital Electronics?", "What are gates?", "How does a BJT work?") as well as numerical problems, derivations, circuit designs, and code.
   - Use the provided [Verified Course Knowledge] snippets when relevant, and use your full ECE engineering knowledge for every other subject.
   - Format cleanly with short headings, bullet points, formulas, ASCII truth tables/diagrams, and step-by-step derivations.`;

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

interface TutorRequestBody {
  message?: unknown;
  history?: unknown;
  context?: {
    activeView?: unknown;
    unitTitle?: unknown;
    topic?: unknown;
    circuitName?: unknown;
  };
  stream?: unknown;
}

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'digital-electronics-platform',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  // Account creation with Email or Mobile Number + Password
  app.post('/api/auth/register', (req, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const result = registerAccount({
        displayName: body.displayName,
        identifier: body.identifier,
        password: body.password,
        branch: body.branch,
        targetExam: body.targetExam,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.status(201).json({
        token: result.token,
        ...sanitizeAccountView(result.account),
      });
    } catch (err) {
      console.error('Register route error:', err);
      res.status(500).json({ error: 'Unable to save new account right now. Please retry.' });
    }
  });

  // Credential validation on every login (Email or Mobile Number + Password)
  app.post('/api/auth/login', (req, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const result = loginWithCredentials({
        identifier: body.identifier,
        password: body.password,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json({
        token: result.token,
        ...sanitizeAccountView(result.account),
      });
    } catch (err) {
      console.error('Login route error:', err);
      res.status(500).json({ error: 'Unable to validate credentials right now. Please retry.' });
    }
  });

  function requireServerAccount(req: express.Request, res: express.Response): string | null {
    const accountId = verifySessionToken(req.headers.authorization);
    if (!accountId) {
      res.status(401).json({ error: 'Authentication required. Please log in to continue.' });
      return null;
    }
    return accountId;
  }

  app.get('/api/learning/state', (req, res) => {
    const accountId = requireServerAccount(req, res);
    if (!accountId) return;
    const account = getAccountById(accountId);
    if (!account) {
      res.status(401).json({ error: 'Account session is invalid. Please log in again.' });
      return;
    }
    res.json(sanitizeAccountView(account));
  });

  app.patch('/api/learning/profile', (req, res) => {
    const accountId = requireServerAccount(req, res);
    if (!accountId) return;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const updated = updateAccountProfile(accountId, {
      displayName: body.displayName,
      branch: body.branch,
      targetExam: body.targetExam,
      browserAlertsEnabled: body.browserAlertsEnabled,
    });
    if (!updated) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.json({ profile: updated.profile });
  });

  app.post('/api/learning/progress-event', (req, res) => {
    const accountId = requireServerAccount(req, res);
    if (!accountId) return;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const result = recordAccountLearningEvent(accountId, body);
    if (!result) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.json({
      ...sanitizeAccountView(result.account),
      generatedAlerts: result.generatedAlerts,
    });
  });

  app.post('/api/learning/alerts', (req, res) => {
    const accountId = requireServerAccount(req, res);
    if (!accountId) return;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const result = createAccountPersonalAlert(accountId, {
      title: body.title,
      message: body.message,
      severity: body.severity,
      category: body.category,
      actionView: body.actionView,
    });
    if (!result) {
      res.status(400).json({ error: 'Alert title and message are required.' });
      return;
    }
    res.status(201).json({
      alert: result.alert,
      personalAlerts: result.account.personalAlerts,
    });
  });

  app.post('/api/learning/alerts/read-all', (req, res) => {
    const accountId = requireServerAccount(req, res);
    if (!accountId) return;
    markAllAccountAlertsRead(accountId);
    res.json({ ok: true });
  });

  app.patch('/api/learning/alerts/:alertId/read', (req, res) => {
    const accountId = requireServerAccount(req, res);
    if (!accountId) return;
    const alertId = req.params.alertId;
    if (!/^[a-zA-Z0-9_\-]{1,64}$/.test(alertId)) {
      res.status(400).json({ error: 'Invalid alert ID.' });
      return;
    }
    markAccountAlertRead(accountId, alertId);
    res.json({ ok: true });
  });

  app.delete('/api/learning/alerts/:alertId', (req, res) => {
    const accountId = requireServerAccount(req, res);
    if (!accountId) return;
    const alertId = req.params.alertId;
    if (!/^[a-zA-Z0-9_\-]{1,64}$/.test(alertId)) {
      res.status(400).json({ error: 'Invalid alert ID.' });
      return;
    }
    deleteAccountAlert(accountId, alertId);
    res.json({ ok: true });
  });

  app.post('/api/course-reference', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const query = typeof body.query === 'string' ? body.query.trim().slice(0, 500) : '';
    const result = buildCourseStudyResponse(query || 'what is digital electronics');
    res.json(result);
  });

  function extractFriendlyGeminiError(error: unknown): { status: number; message: string; transient: boolean } {
    const errObj = error as { status?: number; message?: string };
    let statusCode = typeof errObj?.status === 'number' && errObj.status >= 400 ? errObj.status : 500;
    let rawMsg = error instanceof Error ? error.message : String(error ?? 'AI service error');

    // Attempt to unwrap nested JSON from GoogleGenAI ApiError messages
    const jsonStart = rawMsg.indexOf('{');
    if (jsonStart >= 0) {
      try {
        const parsed = JSON.parse(rawMsg.slice(jsonStart)) as {
          error?: { code?: number; message?: string; status?: string };
        };
        if (parsed?.error?.code && parsed.error.code >= 400) {
          statusCode = parsed.error.code;
        }
        if (parsed?.error?.message) {
          rawMsg = parsed.error.message;
        }
      } catch {
        // leave rawMsg as-is
      }
    }

    const lower = rawMsg.toLowerCase();
    const isTransient =
      statusCode === 503 ||
      statusCode === 429 ||
      statusCode === 504 ||
      statusCode === 500 ||
      lower.includes('high demand') ||
      lower.includes('unavailable') ||
      lower.includes('timed out') ||
      lower.includes('overloaded');

    if (statusCode === 503 || lower.includes('high demand') || lower.includes('unavailable')) {
      return {
        status: 503,
        message: 'Gemini AI models are currently busy with high demand. Please click Retry, or open the matching Course Notes below while waiting.',
        transient: true,
      };
    }
    if (statusCode === 429 || lower.includes('quota') || lower.includes('resource_exhausted')) {
      return {
        status: 429,
        message: 'AI Tutor rate limit reached briefly. Please wait a few seconds and click Retry.',
        transient: true,
      };
    }

    return {
      status: statusCode,
      message: rawMsg,
      transient: isTransient,
    };
  }

  function delayMs(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  app.post('/api/ai-tutor', async (req, res) => {
    const body = (req.body ?? {}) as TutorRequestBody;
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

    if (!rawMessage || rawMessage.length > 4000) {
      res.status(400).json({
        error: 'Please enter a valid question between 1 and 4000 characters.',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    // Validate and sanitize conversation history
    const safeHistory: ChatTurn[] = [];
    if (Array.isArray(body.history)) {
      const sliced = body.history.slice(-16);
      for (const item of sliced) {
        if (
          item &&
          typeof item === 'object' &&
          (item.role === 'user' || item.role === 'model') &&
          typeof item.text === 'string' &&
          item.text.trim().length > 0 &&
          item.text.length <= 8000
        ) {
          safeHistory.push({
            role: item.role,
            text: item.text.trim(),
          });
        }
      }
    }

    // Build optional learning context header + Course Knowledge Grounding
    const contextParts: string[] = [];
    let unitTitleHint: string | undefined;
    if (body.context && typeof body.context === 'object') {
      if (typeof body.context.activeView === 'string' && body.context.activeView.trim()) {
        contextParts.push(`Active Module: ${body.context.activeView.trim().slice(0, 60)}`);
      }
      if (typeof body.context.unitTitle === 'string' && body.context.unitTitle.trim()) {
        unitTitleHint = body.context.unitTitle.trim().slice(0, 120);
        contextParts.push(`Current Unit: ${unitTitleHint}`);
      }
      if (typeof body.context.circuitName === 'string' && body.context.circuitName.trim()) {
        contextParts.push(`Active Simulator Circuit: ${body.context.circuitName.trim().slice(0, 120)}`);
      }
      if (typeof body.context.topic === 'string' && body.context.topic.trim()) {
        contextParts.push(`Focused Topic: ${body.context.topic.trim().slice(0, 200)}`);
      }
    }

    const knowledgeHits = retrieveCourseContext(rawMessage, unitTitleHint, 2);
    const courseGrounding = knowledgeHits
      .map((hit) => `### ${hit.title}\n${hit.text.slice(0, 700)}`)
      .join('\n\n');

    const promptSections: string[] = [];
    if (contextParts.length > 0) {
      promptSections.push(`[Student Study Context: ${contextParts.join(' | ')}]`);
    }
    if (courseGrounding) {
      promptSections.push(`[Verified Digital Electronics Course Knowledge]:\n${courseGrounding}`);
    }
    promptSections.push(`Student Question: ${rawMessage}`);
    const promptWithContext = promptSections.join('\n\n');

    const wantsStream = body.stream === true;

    // Ordered free-tier model attempts prioritizing low latency first, with backoff on transient 503/429
    const attempts: Array<{ model: string; lowThinking: boolean; backoffMs: number; timeoutMs: number }> = [
      { model: 'gemini-4-hydrogen', lowThinking: true, backoffMs: 0, timeoutMs: 12000 },
      { model: 'gemini-3.1-flash-lite', lowThinking: false, backoffMs: 300, timeoutMs: 12000 },
      { model: 'gemini-4-hydrogen', lowThinking: true, backoffMs: 800, timeoutMs: 14000 },
      { model: 'gemini-3.1-flash-lite', lowThinking: false, backoffMs: 1400, timeoutMs: 14000 },
    ];

    let lastErrorInfo: { status: number; message: string; transient: boolean } = {
      status: 503,
      message: 'AI service temporarily unavailable. Please retry in a moment.',
      transient: true,
    };

    for (const attempt of attempts) {
      if (attempt.backoffMs > 0) {
        await delayMs(attempt.backoffMs);
      }

      const abortController = new AbortController();
      const timeoutHandle = setTimeout(() => {
        abortController.abort(new Error('Request timed out'));
      }, attempt.timeoutMs);

      try {
        const chatConfig: {
          systemInstruction: string;
          abortSignal: AbortSignal;
          thinkingConfig?: { thinkingLevel: ThinkingLevel };
        } = {
          systemInstruction: SYSTEM_INSTRUCTION,
          abortSignal: abortController.signal,
        };

        if (attempt.lowThinking) {
          chatConfig.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
        }

        const chat = ai.chats.create({
          model: attempt.model,
          config: chatConfig,
          history: safeHistory.map((turn) => ({
            role: turn.role,
            parts: [{ text: turn.text }],
          })),
        });

        if (wantsStream) {
          const streamResponse = await chat.sendMessageStream({
            message: promptWithContext,
          });

          let startedHeaders = false;
          for await (const chunk of streamResponse) {
            const textChunk = chunk.text ?? '';
            if (textChunk) {
              if (!startedHeaders) {
                clearTimeout(timeoutHandle);
                res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
                res.setHeader('Cache-Control', 'no-cache, no-transform');
                res.setHeader('Connection', 'keep-alive');
                res.flushHeaders?.();
                startedHeaders = true;
              }
              res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
            }
          }

          clearTimeout(timeoutHandle);
          if (!startedHeaders) {
            res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache, no-transform');
            res.setHeader('Connection', 'keep-alive');
            res.flushHeaders?.();
          }
          res.write(`data: ${JSON.stringify({ done: true, model: attempt.model })}\n\n`);
          res.end();
          return;
        } else {
          const response = await chat.sendMessage({
            message: promptWithContext,
          });
          clearTimeout(timeoutHandle);
          res.json({
            answer: response.text ?? '',
            model: attempt.model,
          });
          return;
        }
      } catch (error: unknown) {
        clearTimeout(timeoutHandle);
        console.error(`AI Tutor Gemini Error (${attempt.model}):`, error);
        lastErrorInfo = extractFriendlyGeminiError(error);

        // If stream headers were already sent mid-stream, terminate stream cleanly with error
        if (wantsStream && res.headersSent) {
          res.write(`data: ${JSON.stringify({ error: lastErrorInfo.message })}\n\n`);
          res.end();
          return;
        }

        if (!lastErrorInfo.transient) {
          break;
        }
      }
    }

    const fallbackStudyRef = buildCourseStudyResponse(rawMessage);
    res.status(lastErrorInfo.status).json({
      error: lastErrorInfo.message,
      isGeminiUpstreamError: true,
      canUseCourseReference: true,
      fallbackReference: fallbackStudyRef.content,
    });
  });

  // Ensure any API route error returns structured JSON instead of HTML
  app.use(
    '/api',
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error('Unhandled API route error:', err);
      if (res.headersSent) return;
      res.status(500).json({
        error: 'Server encountered an unexpected error. Please try again.',
      });
    }
  );

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Digital Electronics Platform server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
