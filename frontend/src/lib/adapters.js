// Turns the raw `result` of a tool_result event into product / order cards.
//
// I have not seen your real tool_result payloads, so this is deliberately
// tolerant: it walks the JSON and picks up any object that LOOKS like a
// product (a name + a price) or an order (an order id + a status).
// If your field names differ, add them to the key lists below, that is the
// only place you need to touch. If nothing matches, no cards are shown and the
// answer simply renders as markdown, so nothing breaks.

const NAME = ['name', 'title', 'product_name', 'productName'];
const PRICE = ['price', 'selling_price', 'sale_price', 'unit_price', 'mrp', 'cost', 'amount'];
const IMAGE = ['image', 'image_url', 'imageUrl', 'thumbnail', 'thumbnail_url', 'img', 'photo', 'picture'];
const LINK = ['url', 'link', 'product_url', 'productUrl', 'href'];
const DESC = ['description', 'short_description', 'summary', 'desc'];
const ID = ['id', 'product_id', 'productId', 'sku'];

const ORDER_ID = ['order_id', 'orderId', 'order_number', 'orderNumber', 'order_no'];
const ORDER_STATUS = ['status', 'order_status', 'orderStatus', 'state'];
const ORDER_ETA = [
  'expected_delivery', 'estimated_delivery', 'expected_date', 'expected',
  'delivery_date', 'eta', 'expected_delivery_date',
];
const ORDER_TRACK = ['tracking_url', 'trackingUrl', 'track_url', 'tracking_link'];

function pick(obj, keys) {
  for (const k of keys) {
    const v = obj?.[k];
    if (v !== undefined && v !== null && v !== '') return v;
  }
  return undefined;
}

// Only http(s), root-relative paths and image data URIs are allowed.
export function safeUrl(value) {
  if (Array.isArray(value)) value = value[0];
  if (typeof value !== 'string') return undefined;
  const v = value.trim();
  if (/^https?:\/\//i.test(v) || v.startsWith('/') || /^data:image\//i.test(v)) return v;
  return undefined;
}

function walk(value, visit, depth = 0) {
  if (depth > 4 || value === null || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    value.forEach((v) => walk(v, visit, depth + 1));
    return;
  }
  if (visit(value) === 'stop') return;
  Object.values(value).forEach((v) => walk(v, visit, depth + 1));
}

export function extractCards(toolResult) {
  const products = [];
  const orders = [];
  if (!toolResult) return { products, orders };

  walk(toolResult.result ?? toolResult, (obj) => {
    const orderId = pick(obj, ORDER_ID);
    const status = pick(obj, ORDER_STATUS);
    if (orderId !== undefined && status !== undefined) {
      orders.push({
        key: `order:${orderId}`,
        id: String(orderId),
        status: String(status),
        eta: pick(obj, ORDER_ETA),
        trackUrl: safeUrl(pick(obj, ORDER_TRACK)),
      });
      return 'stop';
    }

    const name = pick(obj, NAME);
    const price = pick(obj, PRICE);
    if (typeof name === 'string' && price !== undefined && typeof price !== 'object') {
      const id = pick(obj, ID);
      products.push({
        key: `product:${id ?? name}`,
        name,
        price,
        image: safeUrl(pick(obj, IMAGE)),
        url: safeUrl(pick(obj, LINK)),
        description: typeof pick(obj, DESC) === 'string' ? pick(obj, DESC) : undefined,
      });
      return 'stop';
    }
  });

  return { products, orders };
}
