import mongoose from "mongoose";

const ApiCredentialSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
  },
  websiteId: {
    type: String,
    required: true,
    unique: true,
    ref: "Website",
  },
  publicKeyHash: {
    type: String,
    required: true,
    unique: true,
  },

  secretKeyHash: {
    type: String,
    required: true,
    unique: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const ApiCredential = mongoose.model("ApiCredential", ApiCredentialSchema);

export default ApiCredential;
