import mongoose from "mongoose";

const EmailLogSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  submissionId: { type: String, required: true },
  recipient: { type: String, required: true },
  provider: { type: String, required: true },
  providerMessageId: { type: String, required: true },
  status: { type: String, required: true },
  attempts: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
});

const EmailLog = mongoose.model("EmailLog", EmailLogSchema);

export default EmailLog;
