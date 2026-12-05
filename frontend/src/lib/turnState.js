import { formatError } from './format';
import { extractCards } from './adapters';
import { SHOW_RESULT_CARDS } from '../config';

// Pure functions that evolve one assistant "turn". The hook just calls these.

let counter = 0;
export const uid = () => `${Date.now().toString(36)}-${counter++}`;

export const createUserTurn = (text) => ({ id: uid(), role: 'user', text });

export const createAssistantTurn = () => ({
  id: uid(),
  role: 'assistant',
  status: 'running', // running | done | stopped | error
  text: '',
  thinking: '',
  // The first node is frontend-only: it covers the wait before the backend speaks.
  steps: [{ id: uid(), label: 'Understanding your request', status: 'running', synthetic: true }],
  products: [],
  orders: [],
  errors: [],
  startedAt: Date.now(),
  activityEndedAt: null,
  endedAt: null,
});

const settleSynthetic = (steps) =>
  steps.map((s) => (s.synthetic && s.status === 'running' ? { ...s, status: 'done' } : s));

const settleAll = (steps, status = 'done') =>
  steps.map((s) => (s.status === 'running' ? { ...s, status } : s));

export function applyThinking(turn, token) {
  return { ...turn, steps: settleSynthetic(turn.steps), thinking: turn.thinking + token };
}

export function applyToolCall(turn, data) {
  const label = String(data ?? '').trim() || 'Working on it';
  const [first, ...rest] = label.split('\n');
  return {
    ...turn,
    steps: [
      ...settleAll(turn.steps),
      { id: uid(), label: first.trim(), detail: rest.join('\n').trim(), status: 'running' },
    ],
  };
}

export function applyToolResult(turn, toolResult, failed) {
  const steps = [...turn.steps];
  for (let i = steps.length - 1; i >= 0; i--) {
    if (steps[i].status === 'running' && !steps[i].synthetic) {
      steps[i] = { ...steps[i], status: failed ? 'error' : 'done' };
      break;
    }
  }

  let { products, orders } = turn;
  if (SHOW_RESULT_CARDS && !failed) {
    const found = extractCards(toolResult);
    const seenP = new Set(products.map((p) => p.key));
    const seenO = new Set(orders.map((o) => o.key));
    products = [...products, ...found.products.filter((p) => !seenP.has(p.key) && seenP.add(p.key))];
    orders = [...orders, ...found.orders.filter((o) => !seenO.has(o.key) && seenO.add(o.key))];
  }
  return { ...turn, steps, products, orders };
}

export function applyText(turn, token) {
  const ended = turn.activityEndedAt ?? Date.now();
  return {
    ...turn,
    steps: settleAll(turn.steps),
    activityEndedAt: ended,
    text: turn.text + token,
  };
}

export function applyError(turn, error) {
  return { ...turn, errors: [...turn.errors, formatError(error)] };
}

export function finalize(turn, { stopped }) {
  const failed = turn.errors.length > 0 && !turn.text;
  const status = stopped ? 'stopped' : failed ? 'error' : 'done';
  const stepStatus = stopped ? 'stopped' : failed ? 'error' : 'done';
  const now = Date.now();
  return {
    ...turn,
    status,
    steps: settleAll(turn.steps, stepStatus),
    activityEndedAt: turn.activityEndedAt ?? now,
    endedAt: now,
  };
}
