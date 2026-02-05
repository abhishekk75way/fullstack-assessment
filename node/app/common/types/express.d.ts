import { DecodedToken } from "./auth.type";

declare global {
  namespace Express {
    interface Request {
      user?: DecodedToken;
    }
  }
}
