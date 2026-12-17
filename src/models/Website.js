import mongoose from "mongoose";

const websiteSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  domain: { type: String, required: true },
  name: { type: String, required: true },
  status: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const Website = mongoose.model("Website", websiteSchema);

export default Website;
