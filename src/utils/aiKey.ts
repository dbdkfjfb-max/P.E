const GEMINI_API_KEY_STORAGE = 'user_gemini_api_key';

export function getStoredAiKey(): string {
  try {
    return localStorage.getItem(GEMINI_API_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setStoredAiKey(key: string): void {
  try {
    if (!key.trim()) {
      localStorage.removeItem(GEMINI_API_KEY_STORAGE);
    } else {
      localStorage.setItem(GEMINI_API_KEY_STORAGE, key.trim());
    }
  } catch (e) {
    console.error('Failed to save API key to localStorage:', e);
  }
}

export function removeStoredAiKey(): void {
  try {
    localStorage.removeItem(GEMINI_API_KEY_STORAGE);
  } catch (e) {
    console.error('Failed to remove API key from localStorage:', e);
  }
}

export function hasStoredAiKey(): boolean {
  return getStoredAiKey().length > 0;
}
