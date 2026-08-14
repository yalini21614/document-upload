const express = require("express");
const cors = require("cors");

const uploadRoutes =
require("./routes/uploadRoutes");

const app = express();

app.use(cors());

app.use(express.json());

app.use("/uploads", express.static("uploads"));

app.use("/api", uploadRoutes);

app.listen(5000, "0.0.0.0", () => {
    console.log("Server Running");
});