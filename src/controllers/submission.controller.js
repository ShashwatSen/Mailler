import { validationResult } from "express-validator";
import Submission from "../models/Submission.js";
import submissionService from "../services/submission/submission.service.js";
import { logger } from "../utils/logger.js";

export const createSubmission = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { websiteId, formId, submissionData } = req.body;

  try {
    const submission = await submissionService.createSubmission(
      websiteId,
      formId,
      submissionData,
    );
    return res.status(201).json(submission);
  } catch (error) {
    logger.error("Server error", { error });
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

export const getSubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find().sort({ createdAt: -1 });
    return res.status(200).json(submissions);
  } catch (error) {
    logger.error("Server error", { error });
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};
