import mongoose from "mongoose";

const FormSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
  },

  websiteId: {
    type: String,
    required: true,
    ref: "Website",
    index: true,
  },

  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },

  theme: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },

  fields: {
    type: [mongoose.Schema.Types.Mixed],
    default: [],
  },

  recipientEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },

  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },

  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

FormSchema.index({ websiteId: 1, createdAt: -1 });
FormSchema.index({ websiteId: 1, status: 1 });

FormSchema.pre("save", function () {
  this.updatedAt = new Date();
});

const Form = mongoose.model("Form", FormSchema);

export default Form;
