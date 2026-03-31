import { NextFunction, Request, Response } from "express";
import { auth } from "../lib/auth";

export enum UserRole {
  CUSTOMER = "customer",
  SELLER = "seller",
  ADMIN = "admin",
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
        emailVerified: boolean;
      };
    }
  }
}

const authMiddleware = (...roles: UserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = await auth.api.getSession({
        headers: req.headers as any,
      });

      console.log(session)
      // Raw session role might be in different casing (e.g., 'SELLER') from provider
      const rawRole = (session?.user?.role as string) || '';
      const normalizedRole = rawRole.toLowerCase();

      // Dev-only debug log
      if (process.env.NODE_ENV !== 'production') {
        console.log('auth check:', {
          id: session?.user?.id,
          role: rawRole,
          normalizedRole,
          emailVerified: session?.user?.emailVerified,
        });
      }

      if (!session || !session.user) {
        return res
          .status(401)
          .json({ success: false, message: "Unauthorized" });
      }

      if (!session.user.emailVerified) {
        return res
          .status(403)
          .json({ success: false, message: "Email not verified" });
      }

      // If specific roles are required, ensure the user has one of them.
      if (roles.length && !roles.includes(normalizedRole as UserRole)) {
        const debug = process.env.NODE_ENV !== 'production' ? { rawRole, normalizedRole } : undefined;
        return res.status(403).json({ success: false, role: rawRole, message: "Forbidden", ...(debug ? { debug } : {}) });
      }

      req.user = {
        id: session.user.id,
        email: session.user.email,
        role: normalizedRole,
        emailVerified: session.user.emailVerified || false,
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default authMiddleware;
