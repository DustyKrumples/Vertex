const express = require("express");
const path = require("path");

function createApp({ publicDir, apiRouter }) {
  const app = express();

  app.use(express.json());
  app.use(express.static(publicDir));
  app.use("/api", apiRouter);

  app.get("/health", (request, response) => {
    response.json({ ok: true, timestamp: Date.now() });
  });

  app.get("*", (request, response) => {
    response.sendFile(path.join(publicDir, "index.html"));
  });

  return app;
}

module.exports = {
  createApp
};
