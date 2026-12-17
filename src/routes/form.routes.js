import { Router } from "express";
import FormController from "../controllers/form.controller.js";
import Authenticate from "../middleware/Authenticate.js";

const router = Router();
router.use(Authenticate);
router.post("/", FormController.registerForm);
router.get("/", FormController.getForms);
router.get("/website/:websiteId", FormController.getFormsByWebsite);
router.get("/:id", FormController.getForm);
router.patch("/:id", FormController.updateForm);
router.delete("/:id", FormController.deleteForm);

export default router;
