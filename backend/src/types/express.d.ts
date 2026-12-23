import type { User } from '../entities/User';
import 'express-serve-static-core';

// Explicitly augment the underlying Express request interface so the
// authenticated user context is visible to every backend controller.
declare module 'express-serve-static-core' {
  interface Request {
    user?: User;
    userRole?: string;
  }
}

export {};
