const mongoose = require("mongoose");
const timestamps = require("mongoose-timestamp");

const submissionSchema = new mongoose.Schema({
  websiteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Website",
    required: true,
  },
  formId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Form",
    required: true,
  },
  submissionData: {
    type: Object,
    required: true,
  },
  deliveryStatus: {
    type: String,
    enum: ["pending", "sent", "failed"],
    default: "pending",
  },
  sentAt: Date,
  failedAt: Date,
  error: String,
  errorMessage: String,
});

submissionSchema.plugin(timestamps);

module.exports = mongoose.model("Submission", submissionSchema);
