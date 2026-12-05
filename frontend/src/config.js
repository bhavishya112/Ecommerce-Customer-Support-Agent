// Everything you might want to tweak without touching components.
// NOTE: API_URL, USER_ID and CONV_ID are the backend contract. They are the
// same values your old index.html sent.

export const API_URL = '/chat';
export const USER_ID = 1;
export const CONV_ID = 1;

export const USER_NAME = 'Bhavishya';
export const CURRENCY = 'INR'; // used only when a product price arrives as a number

// Show product/order cards when a tool_result contains recognisable data.
// Set to false to render everything as markdown only.
export const SHOW_RESULT_CARDS = true;

// true: clicking a prompt card sends it immediately. false: only fills the box.
export const PROMPT_AUTOSUBMIT = true;

export const GREETINGS = [
  'What are we looking for today?',
  "Let's find something good.",
  'Looking for something specific?',
  'Ready when you are.',
  'Your next good find starts here.',
];

export const PROMPT_CARDS = [
  { icon: 'tag', category: 'Product search', prompt: 'Find black Nike running shoes under ₹5000' },
  { icon: 'compare', category: 'Compare', prompt: 'Compare the best wireless earbuds under ₹3000' },
  { icon: 'order', category: 'Order status', prompt: 'Where is my latest order?' },
  { icon: 'store', category: 'Store info', prompt: 'What is your return and refund policy?' },
];
