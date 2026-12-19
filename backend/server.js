const express = require("express");
const cors = require("cors");
require("dotenv").config();

const contextWarRoutes = require("./routes/contextWar");

const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/", (req, res) => {
  res.json({
    name: "EVIDEXA AI",
    version: "1.0.0",
    status: "running"
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/context-war", contextWarRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`EVIDEXA AI running on port ${PORT}`);
});