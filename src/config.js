const path = require("path");

module.exports = {
  port: Number(process.env.PORT || 3000),
  dataDir: path.join(process.cwd(), "data"),
  dbPath: path.join(process.cwd(), "data", "vertex.sqlite"),
  publicDir: path.join(process.cwd(), "public")
};
