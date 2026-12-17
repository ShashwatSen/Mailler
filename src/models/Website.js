import mongoose from "mongoose";

const websiteSchema = new mongoose.Schema({
  _id: { 
    type: String, 
    required: true 
  },
  domain: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  name: { 
    type: String, 
    required: true 
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active"
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
});

const Website = mongoose.model("Website", websiteSchema);

export default Website;