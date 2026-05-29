import { auth } from './firebase';

/**
 * A wrapper around the native fetch API that automatically attaches
 * the Firebase ID Token to the Authorization header if the user is logged in.
 */
export async function fetchWithAuth(url, options = {}) {
  let token = null;
  if (auth.currentUser) {
    try {
      token = await auth.currentUser.getIdToken();
    } catch (error) {
      console.error('Error getting Firebase token:', error);
    }
  }

  // Handle headers
  const headers = new Headers(options.headers || {});
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return fetch(url, {
    ...options,
    headers,
  });
}
