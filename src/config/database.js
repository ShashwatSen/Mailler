import mongoose from "mongoose";
import "dotenv/config";

export default class Database {
  static async connect() {
    try {
      await mongoose.connect(process.env.MONGODB_URL);
      console.log("You successfully connected to MongoDB!");
      return mongoose;
    } catch (err) {
      console.dir(err);
    }
  }

  static async disconnect() {
    await mongoose.connection.close();
  }
}
