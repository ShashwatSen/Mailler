import crypto from "node:crypto";

const hashKey = (key) =>
  crypto.createHash("sha256").update(key).digest();

export default function Authenticate(req, res, next) {
  try {
    const adminKey = process.env.ADMIN_API_KEY;
    const providedKey = req.headers["x-admin-key"];

    if (!adminKey) {
      console.error("ADMIN_API_KEY is not configured.");

      return res.status(500).json({
        success: false,
        message: "Server authentication is not configured."
      });
    }

    if (typeof providedKey !== "string" || !providedKey) {
      return res.status(401).json({
        success: false,
        message: "Administrator authentication required."
      });
    }

    const expectedHash = hashKey(adminKey);
    const providedHash = hashKey(providedKey);

    if (!crypto.timingSafeEqual(expectedHash, providedHash)) {
      return res.status(403).json({
        success: false,
        message: "Invalid administrator credentials."
      });
    }

    next();
  } catch (error) {
    next(error);
  }
}
