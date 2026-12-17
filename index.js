import Server from "./src/server.js";
import Database from "./src/config/database.js";

export default function Main() {
    const server = new Server()
    server.start()
    Database.connect()
}

Main();