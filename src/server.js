import express from "express";

import websiteRoutes from "./routes/website.routes.js";
import formRoutes from "./routes/form.routes.js";
import mailRoutes from "./routes/mail.routes.js";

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

    this.app.use(
      express.json({
        limit: "100kb",
      }),
    );

    this.app.use(
      express.urlencoded({
        extended: false,
        limit: "100kb",
      }),
    );
  }

  configureRoutes() {
    this.app.get("/", (req, res) => {
      res.status(200).json({
        success: true,
        message: "Mailler API is running.",
      });
    });

    this.app.use("/v1/websites", websiteRoutes);
    this.app.use("/v1/forms", formRoutes);
    this.app.use("/v1/mail", mailRoutes);

    this.app.use((req, res) => {
      res.status(404).json({
        success: false,
        message: "API endpoint not found.",
      });
    });
  }

  configureErrorHandling() {
    this.app.use((err, req, res, next) => {
      console.error(err);

      if (res.headersSent) {
        return next(err);
      }

      if (err.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "A record with these details already exists.",
        });
      }

      if (err.name === "CastError") {
        return res.status(400).json({
          success: false,
          message: "Invalid resource ID.",
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error.",
      });
    });
  }

  start() {
    return this.app.listen(this.port, "0.0.0.0", () => {
      console.log(`Mailler API running on port ${this.port}`);
    });
  }
}
