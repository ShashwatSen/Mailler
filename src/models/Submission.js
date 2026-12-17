import mongoose from "mongoose";

const SubmissionSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  formId: { type: String, required: true },
  submissionData: { type: mongoose.Schema.Types.Mixed, default: {} },
  deliveryStatus: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});


const Submission = mongoose.model("Submission", SubmissionSchema);

export default Submission;