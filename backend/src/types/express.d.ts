import { UserDoc } from "../models/user.model";

// Tells TypeScript that req.user exists after "protect"
declare global {
  namespace Express {
    interface Request {
      user?: UserDoc;
    }
  }
}
export {};
