import "dotenv/config";
import Server from "./src/server.js";
import Database from "./src/config/database.js";

async function Main() {
  try {
    await Database.connect();

    const server = new Server();
    server.start();

  } catch (error) {
    console.error("Failed to start Mailler:", error);
    process.exit(1);
  }
}

Main();