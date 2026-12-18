import crypto from "node:crypto";

import ApiCredential from "../models/ApiCredential.js";
import Website from "../models/Website.js";

const hashKey = (key) => crypto.createHash("sha256").update(key).digest("hex");

export function authenticatePublicWebsite(req, res, next) {
  return authenticateWebsite(req, res, next, "public");
}

export function authenticateSecretWebsite(req, res, next) {
  return authenticateWebsite(req, res, next, "secret");
}

async function authenticateWebsite(req, res, next, keyType) {
  try {
    const headerName = keyType === "public" ? "x-api-key" : "x-api-secret";

    if (
      typeof req.headers[headerName] !== "string" ||
      !req.headers[headerName]
    ) {
      return res.status(401).json({
        success: false,
        message: "Website API credentials are required.",
      });
    }

    const keyHash = hashKey(req.headers[headerName]);

    const credential = await ApiCredential.findOne(
      keyType === "public"
        ? { publicKeyHash: keyHash }
        : { secretKeyHash: keyHash },
    ).lean();

    if (!credential) {
      return res.status(403).json({
        success: false,
        message: "Invalid website API credentials.",
      });
    }

    const website = await Website.findById(credential.websiteId).lean();

    if (!website || website.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Website is inactive or unavailable.",
      });
    }

    req.website = website;
    req.websiteCredential = credential;

    next();
  } catch (error) {
    next(error);
  }
}
