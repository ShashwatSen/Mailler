
import express from "express";
import websiteRoutes from "./routes/website.routes.js";

export default class Server {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3000;

    this.configureMiddleware();
    this.configureRoutes();
    this.configureErrorHandling();
  }

  configureMiddleware() {
    this.app.disable("x-powered-by");

    this.app.use(express.json({
      limit: "100kb"
    }));

    this.app.use(express.urlencoded({
      extended: false,
      limit: "100kb"
    }));
  }

  configureRoutes() {
    // Health check.
    this.app.get("/", (req, res) => {
      res.status(200).json({
        success: true,
        message: "Mailler API is running."
      });
    });

    // Website management.
    this.app.use("/v1/websites", websiteRoutes);

    // API 404 handler.
    this.app.use((req, res) => {
      res.status(404).json({
        success: false,
        message: "API endpoint not found."
      });
    });
  }

  configureErrorHandling() {
    this.app.use((err, req, res, next) => {
      console.error(err);

      if (res.headersSent) {
        return next(err);
      }

      res.status(err.status || 500).json({
        success: false,
        message: err.status
          ? err.message
          : "Internal server error."
      });
    });
  }

  start() {
    return this.app.listen(this.port, "0.0.0.0", () => {
      console.log(`Mailler API running on port ${this.port}`);
    });
  }
}
