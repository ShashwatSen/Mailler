
import { Router } from "express";

import WebsiteController from "../controllers/website.controller.js";
import Authenticate from "../middleware/Authenticate.js";

const router = Router();

router.use(Authenticate);
router.post("/", WebsiteController.registerWebsite);
router.get("/", WebsiteController.getWebsites);
router.get("/:id", WebsiteController.getWebsite);
router.patch("/:id", WebsiteController.updateWebsite);
router.patch("/:id/status", WebsiteController.updateWebsiteStatus);

export default router;
