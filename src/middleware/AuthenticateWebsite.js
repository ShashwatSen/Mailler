
import crypto from "node:crypto";

import ApiCredential from "../models/ApiCredential.js";
import Website from "../models/Website.js";

const hashKey = (key) =>
  crypto.createHash("sha256").update(key).digest("hex");

function safeCompare(a, b) {
  const first = Buffer.from(a, "hex");
  const second = Buffer.from(b, "hex");

  return (
    first.length === second.length &&
    crypto.timingSafeEqual(first, second)
  );
}

export function authenticatePublicWebsite(req, res, next) {
  return authenticateWebsite(req, res, next, "public");
}

export function authenticateSecretWebsite(req, res, next) {
  return authenticateWebsite(req, res, next, "secret");
}

async function authenticateWebsite(req, res, next, keyType) {
  try {
    const headerName =
      keyType === "public" ? "x-api-key" : "x-api-secret";

    const providedKey = req.headers[headerName];

    if (typeof providedKey !== "string" || !providedKey) {
      return res.status(401).json({
        success: false,
        message: "Website API credentials are required."
      });
    }

    const keyHash = hashKey(providedKey);

    const credential = await ApiCredential.findOne(
      keyType === "public"
        ? { publicKeyHash: keyHash }
        : { secretKeyHash: keyHash }
    ).lean();

    if (!credential) {
      return res.status(403).json({
        success: false,
        message: "Invalid website API credentials."
      });
    }

    const website = await Website.findById(
      credential.websiteId
    ).lean();

    if (!website || website.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Website is inactive or unavailable."
      });
    }

    req.website = website;
    req.websiteCredential = credential;

    next();
  } catch (error) {
    next(error);
  }
}
