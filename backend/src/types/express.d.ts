import 'express-serve-static-core';

declare module 'express-serve-static-core' {
  interface Request {
    user?: {
      id: string;
      email: string;
      name: string | null;
      role: string;
      status: string;
      toSafeJSON(): Record<string, unknown>;
    };
    userRole?: string;
  }
}

export {};
