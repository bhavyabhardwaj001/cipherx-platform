export type UserRole = 'team' | 'volunteer' | 'admin';

export interface User {
  id: string;
  role: UserRole;
  identifier: string;
  name: string;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  loginTeam: (teamCode: string, pin: string) => Promise<User>;
  loginStaff: (identifier: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}
