import express from "express";
import {
  getFormsByWebsite,
  updateForm,
  deleteForm,
} from "../controllers/form.controller.js";
import Authenticate from "../middleware/Authenticate.js";

const router = express.Router();
router.use(Authenticate);
router.get("/forms", getFormsByWebsite);
router.patch("/forms/:id", updateForm);
router.delete("/forms/:id", deleteForm);

export default router;
