import mongoose from "mongoose";

const FormSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  websiteId: { type: String, required: true },
  name: { type: String, required: true },
  theme: { type: String, required: true },
  fields: { type: [mongoose.Schema.Types.Mixed], default: [] },
  recipientEmail: { type: String, required: true },
  status: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const Form = mongoose.model("Form", FormSchema);

export default Form;