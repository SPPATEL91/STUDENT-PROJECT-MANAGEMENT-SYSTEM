const USER_KEY = "spmsUser";
const TOKEN_KEY = "spmsToken";

export function getAuthToken() {
  return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || "";
}
export function getAuthUser() {
  const raw = sessionStorage.getItem(USER_KEY) || localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    clearAuthSession();
    return null;
  }
}

export function saveAuthUser(user) {
  const target = sessionStorage.getItem(TOKEN_KEY) ? sessionStorage : localStorage;
  target.setItem(USER_KEY, JSON.stringify(user));
}

export function setAuthSession(token, user, rememberMe = true) {
  clearAuthSession();
  const target = rememberMe ? localStorage : sessionStorage;
  target.setItem(TOKEN_KEY, token);
  target.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}
