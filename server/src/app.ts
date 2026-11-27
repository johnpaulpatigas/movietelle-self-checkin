import express from "express";

const app = express();

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "Movietelle self check-in API" });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

export default app;
