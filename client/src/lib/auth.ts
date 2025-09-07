interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
}

class AuthService {
  private storageKey = 'auth';

  getAuth(): AuthState {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error parsing stored auth:', error);
    }
    return { user: null, token: null };
  }

  setAuth(auth: AuthState) {
    localStorage.setItem(this.storageKey, JSON.stringify(auth));
  }

  clearAuth() {
    localStorage.removeItem(this.storageKey);
  }

  isAuthenticated(): boolean {
    const { token } = this.getAuth();
    return !!token;
  }

  isAdmin(): boolean {
    const { user } = this.getAuth();
    return user?.role === 'admin';
  }

  getAuthHeaders() {
    const { token } = this.getAuth();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}

export const authService = new AuthService();
