import 'express-session';

export interface SessionUser {
  id: string;
  role: 'team' | 'volunteer' | 'admin';
  identifier: string;
  name: string;
}

declare module 'express-session' {
  interface SessionData {
    user?: SessionUser;
  }
}
