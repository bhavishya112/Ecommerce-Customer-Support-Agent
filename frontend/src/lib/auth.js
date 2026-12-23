async function authRequest(path, { method = 'GET', body } = {}) {
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const responseText = await response.text();
  let payload = null;
  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      throw new Error('The server returned an unreadable response.');
    }
  }
  if (!response.ok) {
    const error = new Error(payload?.detail || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

export async function getCurrentCustomer() {
  try {
    return await authRequest('/auth/me');
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

export function loginCustomer({ email, password }) {
  return authRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export function signupCustomer({ name, email, password }) {
  return authRequest('/auth/signup', {
    method: 'POST',
    body: { name, email, password },
  });
}

export function logoutCustomer() {
  return authRequest('/auth/logout', { method: 'POST' });
}

export function deleteCustomerAccount(password) {
  return authRequest('/auth/account', {
    method: 'DELETE',
    body: { password },
  });
}
