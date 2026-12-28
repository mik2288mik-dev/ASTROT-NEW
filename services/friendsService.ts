import { apiFetch } from './apiClient';
import { getUiLanguage } from '../lib/i18n';

export type Friend = {
  id: string;
  name: string;
  birthDate: string | null;
  unread: number;
  lastMessage: { body: string; mine: boolean; at: string } | null;
  notifyMessages: boolean;
};

export type FriendMessage = { id: number; mine: boolean; body: string; kind: 'text' | 'card'; payload: { title?: string; kicker?: string } | null; at: string };

export type FriendsState = { code: string; friends: Friend[] };

const FRIEND_ERRORS: Record<string, { ru: string; en: string; es: string }> = {
  CODE_NOT_FOUND: {
    ru: 'Такого кода нет. Проверь буквы и цифры.',
    en: 'That code was not found. Check the letters and numbers.',
    es: 'No existe ese código. Revisa las letras y los números.',
  },
  SELF_CODE: {
    ru: 'Это твой собственный код. Нужен код друга.',
    en: 'That is your own code. Enter a friend’s code instead.',
    es: 'Ese es tu propio código. Introduce el código de un amigo.',
  },
  NOT_FRIENDS: {
    ru: 'Этот человек больше не в твоём списке.',
    en: 'This person is no longer on your list.',
    es: 'Esta persona ya no está en tu lista.',
  },
  TOO_MANY_MESSAGES: {
    ru: 'Слишком много сообщений подряд. Подожди минуту.',
    en: 'Too many messages in a row. Please wait a minute.',
    es: 'Demasiados mensajes seguidos. Espera un minuto.',
  },
  EMPTY_MESSAGE: {
    ru: 'Напиши что-нибудь.',
    en: 'Write something first.',
    es: 'Escribe algo primero.',
  },
};

export function friendErrorText(code: string): string {
  const lang = getUiLanguage();
  const entry = FRIEND_ERRORS[code];
  if (entry) return entry[lang] || entry.ru;
  if (lang === 'en') return 'Could not complete that. Check your internet connection and try again.';
  if (lang === 'es') return 'No se pudo completar. Revisa tu conexión a internet e inténtalo de nuevo.';
  return 'Не получилось. Проверь интернет и попробуй ещё раз.';
}

async function call(path: string, init: RequestInit): Promise<any> {
  const response = await apiFetch(path, init, 15_000);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(String(body?.error || 'FRIENDS_UNAVAILABLE'));
  return body;
}

const json = (method: string, data: unknown): RequestInit => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });

export const loadFriends = (): Promise<FriendsState> => call('/api/friends', { method: 'GET' });
export const addFriend = (code: string): Promise<FriendsState> => call('/api/friends', json('POST', { code }));
export const deleteFriend = (friendId: string): Promise<FriendsState> => call('/api/friends', json('DELETE', { friendId }));
export const loadMessages = (friendId: string, after = 0): Promise<{ messages: FriendMessage[] }> =>
  call(`/api/friends/messages?friendId=${encodeURIComponent(friendId)}&after=${after}`, { method: 'GET' });
export const postMessage = (friendId: string, body: string, card?: { kicker: string; title: string }): Promise<{ message: FriendMessage }> =>
  call('/api/friends/messages', json('POST', card ? { friendId, body, kind: 'card', payload: card } : { friendId, body }));
export const setNotifyMessages = (friendId: string, notifyMessages: boolean): Promise<{ ok: true }> =>
  call('/api/friends/messages', json('PATCH', { friendId, notifyMessages }));

const PENDING_KEY = 'nebo.friend.pending.v1';

/** An invite link (?friend=NEBO-XXXX) is kept until the person is in the app, then the friend is added. */
export function rememberInviteFromUrl(): void {
  try {
    const code = new URLSearchParams(window.location.search).get('friend');
    if (code && /^NEBO-[A-Z0-9]{4}$/i.test(code)) window.localStorage.setItem(PENDING_KEY, code.toUpperCase());
  } catch { /* storage may be unavailable */ }
}

export function takePendingInvite(): string | null {
  try {
    const code = window.localStorage.getItem(PENDING_KEY);
    if (code) window.localStorage.removeItem(PENDING_KEY);
    return code;
  } catch {
    return null;
  }
}

export function inviteLink(code: string): string {
  return `https://api.tvoi-goroskop.ru/?friend=${encodeURIComponent(code)}`;
}
