
import mongoose from "mongoose";

const SubmissionSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true
  },

  websiteId: {
    type: String,
    required: true,
    ref: "Website",
    index: true
  },

  formId: {
    type: String,
    required: true,
    ref: "Form",
    index: true
  },

  submissionData: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },

  deliveryStatus: {
    type: String,
    enum: ["pending", "queued", "sent", "failed"],
    default: "pending"
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

SubmissionSchema.index({ formId: 1, createdAt: -1 });
SubmissionSchema.index({ deliveryStatus: 1, createdAt: 1 });

const Submission = mongoose.model(
  "Submission",
  SubmissionSchema
);

export default Submission;
