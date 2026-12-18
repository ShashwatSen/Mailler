import { Router } from "express";
import MailController from "../controllers/mail.controller.js";
import {
  authenticatePublicWebsite,
  authenticateSecretWebsite,
} from "../middleware/AuthenticateWebsite.js";
const router = Router();

router.get(
  "/public/forms/:formId",
  authenticatePublicWebsite,
  MailController.getPublicForm,
);
router.post("/submit", authenticateSecretWebsite, MailController.submitForm);

export default router;
