// Experience Hub API worker.
//
// Serves:
//   GET /api/trainers        -> list of trainers/experiences
//   GET /api/quiz/questions -> quiz question bank
//   GET /api/tools          -> list of tools (live + coming soon)
//   GET /api/creations      -> saved Book of Shapes pieces (D1 or [])
//   POST /api/creations     -> save a shapes piece (D1; 503 without DB)
//
// The question bank is served from D1 when the DB binding exists
// (table `questions`, see schema.sql). Until D1 is bound, the worker
// falls back to the bundled question set below, so the site works
// with zero setup.
//
// This file is used in two ways:
//   1. As a standalone Cloudflare Worker (default export, fetch handler).
//      With static assets configured it also serves the site itself.
//   2. Imported by Pages Functions (functions/api/*) which call handleApi.

export const TRAINERS = [
  {
    id: 'morse',
    name: 'Morse Code Trainer',
    description: 'Learn the Morse alphabet by ear, then test yourself in a 10-round quiz.',
    path: '/trainers/morse.html',
    status: 'live',
  },
  {
    id: 'quiz',
    name: 'Quiz Trainer',
    description: 'General-knowledge questions, four choices, ten rounds. Build your streak.',
    path: '/trainers/quiz.html',
    status: 'live',
  },
  { id: 'simulator-3d', name: '3D Simulator', description: 'Drive and explore in 3D.', path: null, status: 'soon' },
  { id: 'virtual-lab', name: 'Virtual Lab', description: 'Assemble and wire electronics on a virtual workbench.', path: null, status: 'soon' },
  { id: 'daily-challenge', name: 'Daily Challenge', description: 'One fresh challenge every day.', path: null, status: 'soon' },
  { id: 'live-quiz', name: 'Live Quiz Room', description: 'Play the quiz live with other people, in real time.', path: null, status: 'soon' },
];

// Tools with weight: the real tools on the home page (trainers are separate).
export const TOOLS = [
  {
    id: 'qr',
    name: 'QR Code Generator',
    description: 'Turn any link or text into a crisp QR code. Download as PNG or SVG.',
    path: '/tools/qr.html',
    category: 'generator',
    status: 'live',
  },
  {
    id: 'shapes',
    name: 'Book of Shapes',
    description: 'Generative shape art from a seed. Save pieces or download SVG/PNG.',
    path: '/tools/shapes.html',
    category: 'generative',
    status: 'live',
  },
  {
    id: 'rover',
    name: '3D Rover',
    description: 'Drive a rover across a procedural Mars terrain in 3D.',
    path: '/tools/rover.html',
    category: 'simulator',
    status: 'live',
  },
  { id: 'pdf', name: 'PDF Tools', description: 'Merge, split and compress PDFs entirely in your browser.', path: null, category: 'document', status: 'soon' },
  { id: 'atlas', name: 'Human Atlas', description: 'Layered anatomy you can peel apart, system by system.', path: null, category: 'learning', status: 'soon' },
  { id: 'circuit', name: 'Circuit Lab', description: 'Wire circuits and watch the current flow.', path: null, category: 'simulator', status: 'soon' },
  { id: 'daily', name: 'Daily Challenge', description: 'One fresh challenge every day, with a leaderboard.', path: null, category: 'challenge', status: 'soon' },
];

// Bundled question bank. Keep in sync with public/trainers/quiz.html.
// `answer` is the index of the correct option (0-based).
export const QUESTIONS = [
  { question: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Saturn'], answer: 1, difficulty: 'easy' },
  { question: 'What is the capital of Japan?', options: ['Kyoto', 'Osaka', 'Tokyo', 'Seoul'], answer: 2, difficulty: 'easy' },
  { question: 'How many sides does a hexagon have?', options: ['5', '6', '7', '8'], answer: 1, difficulty: 'easy' },
  { question: 'What is the chemical symbol for gold?', options: ['Ag', 'Gd', 'Go', 'Au'], answer: 3, difficulty: 'medium' },
  { question: 'Who wrote Romeo and Juliet?', options: ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain'], answer: 1, difficulty: 'easy' },
  { question: 'What is the largest ocean on Earth?', options: ['Atlantic', 'Indian', 'Pacific', 'Arctic'], answer: 2, difficulty: 'easy' },
  { question: 'How many minutes are in 2 hours?', options: ['60', '90', '120', '180'], answer: 2, difficulty: 'easy' },
  { question: 'What gas do plants absorb from the air?', options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'], answer: 1, difficulty: 'easy' },
  { question: 'Which animal is the largest land mammal?', options: ['Giraffe', 'Hippopotamus', 'African elephant', 'Polar bear'], answer: 2, difficulty: 'medium' },
  { question: 'What is 15 + 27?', options: ['40', '41', '42', '43'], answer: 2, difficulty: 'easy' },
  { question: 'Which language is spoken in Brazil?', options: ['Spanish', 'Portuguese', 'French', 'Italian'], answer: 1, difficulty: 'easy' },
  { question: 'What is the smallest prime number?', options: ['0', '1', '2', '3'], answer: 2, difficulty: 'medium' },
  { question: 'Which instrument has 88 keys?', options: ['Guitar', 'Piano', 'Violin', 'Harp'], answer: 1, difficulty: 'easy' },
  { question: 'What is the capital of Australia?', options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], answer: 2, difficulty: 'medium' },
  { question: 'How many days are in a leap year?', options: ['364', '365', '366', '367'], answer: 2, difficulty: 'easy' },
  { question: 'What is the main ingredient in guacamole?', options: ['Tomato', 'Avocado', 'Onion', 'Lime'], answer: 1, difficulty: 'easy' },
  { question: 'Which metal is liquid at room temperature?', options: ['Iron', 'Mercury', 'Copper', 'Aluminium'], answer: 1, difficulty: 'medium' },
  { question: 'What is the largest hot desert in the world?', options: ['Gobi', 'Sahara', 'Arabian', 'Kalahari'], answer: 1, difficulty: 'medium' },
  { question: 'How many colours are in a rainbow?', options: ['5', '6', '7', '8'], answer: 2, difficulty: 'easy' },
  { question: 'Which organ pumps blood around the human body?', options: ['Liver', 'Heart', 'Lung', 'Brain'], answer: 1, difficulty: 'easy' },
  { question: 'What is the square root of 144?', options: ['11', '12', '14', '16'], answer: 1, difficulty: 'medium' },
  { question: 'Which country is home to the kangaroo?', options: ['India', 'Australia', 'Kenya', 'Brazil'], answer: 1, difficulty: 'easy' },
  { question: 'What do bees produce?', options: ['Milk', 'Honey', 'Silk', 'Wool'], answer: 1, difficulty: 'easy' },
  { question: 'Which season follows summer?', options: ['Winter', 'Autumn', 'Spring', 'Summer'], answer: 1, difficulty: 'easy' },
];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

// Load questions from D1 when bound; otherwise use the bundled set.
async function loadQuestions(env) {
  if (env && env.DB) {
    try {
      const result = await env.DB.prepare(
        "SELECT question, options, answer, difficulty FROM questions WHERE trainer = 'quiz' ORDER BY id"
      ).all();
      if (result && Array.isArray(result.results) && result.results.length > 0) {
        return result.results.map((row) => ({
          question: row.question,
          options: JSON.parse(row.options),
          answer: row.answer,
          difficulty: row.difficulty || 'easy',
        }));
      }
    } catch (err) {
      // D1 read failed (table missing, binding misconfigured): fall through
      // to the bundled set instead of breaking the site.
      console.error('D1 questions read failed, using bundled set:', err);
    }
  }
  return QUESTIONS;
}

// Book of Shapes gallery. Without D1 the list is empty and saving
// answers 503 — the page still works (downloads) and says so.
async function listCreations(env) {
  if (!env || !env.DB) return { creations: [], source: 'none' };
  try {
    const result = await env.DB.prepare(
      'SELECT id, name, svg, seed, created_at FROM creations ORDER BY id DESC LIMIT 50'
    ).all();
    return { creations: result.results || [], source: 'd1' };
  } catch (err) {
    console.error('creations list failed:', err);
    return { creations: [], source: 'error' };
  }
}

async function saveCreation(env, body) {
  if (!env || !env.DB) return json({ error: 'db_unavailable' }, 503);
  if (!body || typeof body.svg !== 'string' || !body.svg.trim()) {
    return json({ error: 'svg_required' }, 400);
  }
  // 200 KB is plenty for generated shapes; reject absurd payloads.
  if (body.svg.length > 200000) return json({ error: 'svg_too_large' }, 400);
  const name = (typeof body.name === 'string' && body.name.trim())
    ? body.name.trim().slice(0, 80) : 'Untitled';
  const seed = typeof body.seed === 'string' ? body.seed.slice(0, 40) : '';
  try {
    const result = await env.DB.prepare(
      'INSERT INTO creations (name, svg, seed) VALUES (?, ?, ?)'
    ).bind(name, body.svg, seed).run();
    const id = result.meta && result.meta.last_row_id != null
      ? result.meta.last_row_id : null;
    return json({ ok: true, id });
  } catch (err) {
    console.error('creations save failed:', err);
    return json({ error: 'db_error' }, 500);
  }
}

// Shared API handler. Returns a Response for /api/* paths, or null
// when the request is not an API call.
export async function handleApi(request, env) {
  const url = new URL(request.url);

  if (request.method === 'GET' && url.pathname === '/api/trainers') {
    return json({ trainers: TRAINERS });
  }

  if (request.method === 'GET' && url.pathname === '/api/quiz/questions') {
    const questions = await loadQuestions(env);
    return json({ questions, source: env && env.DB ? 'd1' : 'bundled', count: questions.length });
  }

  if (request.method === 'GET' && url.pathname === '/api/tools') {
    return json({ tools: TOOLS });
  }

  if (url.pathname === '/api/creations') {
    if (request.method === 'GET') {
      return json(await listCreations(env));
    }
    if (request.method === 'POST') {
      let body = null;
      try { body = await request.json(); }
      catch (e) { return json({ error: 'bad_json' }, 400); }
      return saveCreation(env, body);
    }
  }

  return null;
}

export default {
  async fetch(request, env) {
    const apiResponse = await handleApi(request, env);
    if (apiResponse) return apiResponse;

    // Standalone Worker with static assets: serve the site for non-API paths.
    if (env && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return json({ error: 'Not found' }, 404);
  },
};
