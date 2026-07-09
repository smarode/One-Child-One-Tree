const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
require("./config/db");

const hospitalRoutes = require("./routes/hospitalRoutes");
const childRegistrationRoutes = require("./routes/childRegistrationRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const treeRoutes = require("./routes/treeRoutes");
const adminRoutes = require("./routes/adminRoutes");
const treeSpeciesRoutes = require("./routes/treeSpeciesRoutes");
const volunteerRoutes = require("./routes/volunteerRoutes");
const qrRoutes = require("./routes/qrRoutes");

const app = express();
const PORT = process.env.PORT || 5000;
const clientDir = path.join(__dirname, "..", "client");

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(clientDir, "uploads")));
app.use(express.static(clientDir));

// API routes
app.use("/api/hospitals", hospitalRoutes);
app.use("/api/registrations", childRegistrationRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/trees", treeRoutes);
app.use("/api/admins", adminRoutes);
app.use("/api/tree-species", treeSpeciesRoutes);
app.use("/api/volunteers", volunteerRoutes);
app.use("/api/qr", qrRoutes);

// Home route
app.get("/", (req, res) => {
  res.sendFile(path.join(clientDir, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
