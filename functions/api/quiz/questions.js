// Pages Function: GET /api/quiz/questions
// Thin wrapper over the shared API in src/worker.js.
import { handleApi } from '../../../src/worker.js';

export async function onRequest(context) {
  const res = await handleApi(context.request, context.env);
  return res || new Response(JSON.stringify({ error: 'Not found' }), {
    status: 404,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}
