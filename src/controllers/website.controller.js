import crypto from "node:crypto";
import Website from "../models/Website.js";
import ApiCredential from "../models/ApiCredential.js";

const generateId = (prefix) =>
  `${prefix}_${crypto.randomBytes(12).toString("hex")}`;

const generateKey = (prefix) =>
  `${prefix}_${crypto.randomBytes(32).toString("hex")}`;

const hashKey = (key) => crypto.createHash("sha256").update(key).digest("hex");

// Normalize and validate a domain.
const normalizeDomain = (domain) => {
  if (typeof domain !== "string") {
    throw new Error("A valid domain name is required.");
  }

  const normalized = domain.trim().toLowerCase();

  if (
    !normalized ||
    normalized.includes("/") ||
    normalized.includes("@") ||
    normalized.includes(":")
  ) {
    throw new Error("Invalid domain name.");
  }

  const url = new URL(`https://${normalized}`);

  if (
    url.hostname !== normalized ||
    !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(
      normalized,
    )
  ) {
    throw new Error("Invalid domain name.");
  }

  return normalized;
};

class WebsiteController {
  // POST /v1/websites
  static async registerWebsite(req, res, next) {
    let website;

    try {
      const { name, domain } = req.body;

      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "A valid website name is required (maximum 100 characters).",
        });
      }

      const normalizedDomain = normalizeDomain(domain);

      const existingWebsite = await Website.findOne({
        domain: normalizedDomain,
      });

      if (existingWebsite) {
        return res.status(409).json({
          success: false,
          message: "This domain is already registered.",
        });
      }

      const websiteId = generateId("web");
      const publicKey = generateKey("pk");
      const secretKey = generateKey("sk");

      website = await Website.create({
        _id: websiteId,
        name: name.trim(),
        domain: normalizedDomain,
        status: "active",
      });

      try {
        await ApiCredential.create({
          _id: generateId("cred"),
          websiteId,
          publicKeyHash: hashKey(publicKey),
          secretKeyHash: hashKey(secretKey),
        });
      } catch (error) {
        // Avoid leaving an orphaned website if credential creation fails.
        await Website.deleteOne({ _id: websiteId });
        throw error;
      }

      return res.status(201).json({
        success: true,
        message: "Website registered successfully.",
        website: {
          id: website._id,
          name: website.name,
          domain: website.domain,
          status: website.status,
          createdAt: website.createdAt,
        },
        credentials: {
          publicKey,
          secretKey,
          warning:
            "Save these credentials securely. The secret key will not be displayed again.",
        },
      });
    } catch (error) {
      if (error.message === "Invalid URL" || error.message.includes("domain")) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  // GET /v1/websites
  static async getWebsites(req, res, next) {
    try {
      const websites = await Website.find()
        .select("_id name domain status createdAt")
        .sort({ createdAt: -1 })
        .lean();

      return res.status(200).json({
        success: true,
        count: websites.length,
        websites,
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /v1/websites/:id
  static async getWebsite(req, res, next) {
    try {
      const website = await Website.findById(req.params.id)
        .select("_id name domain status createdAt")
        .lean();

      if (!website) {
        return res.status(404).json({
          success: false,
          message: "Website not found.",
        });
      }

      return res.status(200).json({
        success: true,
        website,
      });
    } catch (error) {
      next(error);
    }
  }

  // PATCH /v1/websites/:id
  static async updateWebsite(req, res, next) {
    try {
      const { name, domain } = req.body;

      const updates = {};

      if (name !== undefined) {
        if (
          typeof name !== "string" ||
          !name.trim() ||
          name.trim().length > 100
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid website name.",
          });
        }

        updates.name = name.trim();
      }

      if (domain !== undefined) {
        updates.domain = normalizeDomain(domain);

        const existing = await Website.findOne({
          domain: updates.domain,
          _id: { $ne: req.params.id },
        });

        if (existing) {
          return res.status(409).json({
            success: false,
            message: "This domain is already registered.",
          });
        }
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          success: false,
          message: "No valid update fields provided.",
        });
      }

      const website = await Website.findByIdAndUpdate(
        req.params.id,
        { $set: updates },
        { new: true, runValidators: true },
      ).select("_id name domain status createdAt");

      if (!website) {
        return res.status(404).json({
          success: false,
          message: "Website not found.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Website updated successfully.",
        website,
      });
    } catch (error) {
      if (error.message === "Invalid URL" || error.message.includes("domain")) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  // PATCH /v1/websites/:id/status
  static async updateWebsiteStatus(req, res, next) {
    try {
      const { status } = req.body;

      if (!["active", "inactive"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Status must be either active or inactive.",
        });
      }

      const website = await Website.findByIdAndUpdate(
        req.params.id,
        { $set: { status } },
        { new: true, runValidators: true },
      ).select("_id name domain status");

      if (!website) {
        return res.status(404).json({
          success: false,
          message: "Website not found.",
        });
      }

      return res.status(200).json({
        success: true,
        message: `Website ${status} successfully.`,
        website,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default WebsiteController;
