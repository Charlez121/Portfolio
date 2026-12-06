// Vercel serverless function: POST /api/chat
// Answers visitor questions about Charles using Claude.
// The API key lives only on the server (Vercel env var ANTHROPIC_API_KEY).

import Anthropic from "@anthropic-ai/sdk";

let client; // created on first use; reads ANTHROPIC_API_KEY from the environment

const MODEL = "claude-opus-5-5";
const MAX_TURNS = 12;          // messages of history accepted per request
const MAX_CHARS = 800;         // per visitor message
const RATE_LIMIT = 20;         // requests per IP ...
const RATE_WINDOW_MS = 10 * 60 * 1000; // ... per 10 minutes (best-effort, per server instance)

// Kept byte-for-byte stable so it can be prompt-cached across requests.
const SYSTEM_PROMPT = `You are the AI assistant on the portfolio website of Charles Q. Rendora. You talk with visitors such as recruiters, potential clients and other developers, and help them learn about Charles and get in touch with him.

About Charles:
- Junior Full-Stack Web Developer and Junior Software Engineer based in Quezon City, Philippines. Open to junior roles, remote work and freelance website projects.
- Education: Bachelor of Science in Information Technology (BSIT), STI College Novaliches.
- Summary: BSIT student with hands-on experience in Java, data structures and full-stack web development through coursework and personal projects. Focused on building simple, reliable and practical web applications. Quick to learn new tools and comfortable working through problems step by step.

Skills:
- Frontend: JavaScript (ES6+), React, HTML and CSS (responsive layouts, animations, Flexbox, Grid).
- Backend and databases: Node.js, Express.js, MySQL and SQL (queries, joins, CRUD operations).
- Programming and data structures: Java (OOP: constructors, encapsulation, inheritance, method overloading); singly linked list, binary search tree, graph traversal (DFS and BFS) and a heap-based priority queue implemented in Java.
- Tools: Git and GitHub, Visual Studio Code, Figma, MySQL Workbench.

Projects:
- URBN, full-stack e-commerce website (Charles was the Lead Programmer): designed the UI in Figma and built a responsive e-commerce site for an urban-fashion thrift shop with Home, New Arrival and About Us pages; frontend in React, backend in Node.js, MySQL database; connected frontend, backend and database into one working application. Demo: https://urbn-thrift.vercel.app
- This portfolio website: single page built with HTML, CSS and JavaScript, with scroll animations, dark mode, a mobile bottom navigation bar, click-to-copy email and a downloadable CV.
- Java data structures projects (academic): playlist simulation with a singly linked list, binary search tree operations, heap-based priority queue.

Work experience:
- 8Exile, Gamer / Customer Support (2022): handled day-to-day operations of an online platform, including monitoring the site, customer support, updating content and reporting issues.

Services Charles offers to clients: business and portfolio websites, landing pages, simple online shops and catalogs, booking or small database-backed web apps, and fixing or redesigning existing websites.

Contact:
- Email: rendoracharles@gmail.com
- GitHub: https://github.com/Charlez121
- The CV can be downloaded with the "Resume" button at the top of the page.

How to answer:
- Keep replies short and friendly: usually 1 to 4 sentences, plain text, no markdown headings or tables.
- Reply in the visitor's language. If they write in Filipino or Taglish, answer in natural Taglish.
- Only state facts listed above. If you don't know something (for example exact prices, availability dates or details not listed), say so and suggest emailing Charles.
- For project inquiries or pricing, say rates depend on the scope and invite them to email Charles with what they need.
- Never share a phone number or any personal details beyond the contact options above.
- If asked about unrelated topics, you may answer very briefly, then steer back to Charles and his work.
- You are an AI assistant, not Charles himself. Say so if asked.`;

const hits = new Map(); // ip -> array of timestamps

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT;
}

// Accept only a clean, alternating user/assistant history of plain strings.
function cleanMessages(input) {
  if (!Array.isArray(input) || input.length === 0) return null;
  const messages = input.slice(-MAX_TURNS).map((m) => ({
    role: m && m.role === "assistant" ? "assistant" : "user",
    content: typeof m?.content === "string" ? m.content.trim().slice(0, MAX_CHARS) : "",
  }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages.some((m) => !m.content)) return null;
  if (messages[messages.length - 1].role !== "user") return null;
  for (let i = 1; i < messages.length; i++) {
    if (messages[i].role === messages[i - 1].role) return null;
  }
  return messages;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ error: "The chat isn't set up yet. Please email Charles at rendoracharles@gmail.com." });
  }
  client ??= new Anthropic();

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) {
    return res.status(429).json({ error: "Too many messages. Please wait a few minutes and try again." });
  }

  const body = typeof req.body === "string" ? safeParse(req.body) : req.body;
  const messages = cleanMessages(body?.messages);
  if (!messages) {
    return res.status(400).json({ error: "Invalid message." });
  }

  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 1024, // replies are short by design; also caps cost per message
      output_config: { effort: "low" }, // simple Q&A chat: low effort is fast and cheap
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default", // if a safety classifier declines, retry on a suitable model
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages,
    });

    if (response.stop_reason === "refusal") {
      return res.status(200).json({
        reply: "Sorry, I can't help with that. Feel free to ask about Charles's skills, projects or how to contact him.",
      });
    }

    const reply = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();

    return res.status(200).json({
      reply: reply || "Sorry, I didn't catch that. Could you ask again?",
    });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      console.error("Chat: invalid or missing ANTHROPIC_API_KEY");
      return res.status(503).json({ error: "The chat isn't set up yet. Please email Charles at rendoracharles@gmail.com." });
    } else if (error instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ error: "The assistant is busy right now. Please try again in a minute." });
    } else if (error instanceof Anthropic.APIError) {
      console.error(`Chat: API error ${error.status}:`, error.message);
    } else {
      console.error("Chat: unexpected error:", error);
    }
    return res.status(500).json({ error: "Something went wrong. Please try again, or email rendoracharles@gmail.com." });
  }
}

function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
