export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'member' | 'librarian';
}

export interface AuthSession {
  user: AuthUser;
  token: string;
  expiresAt: number;
}
