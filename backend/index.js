const express = require("express");
const cors = require("cors");
const connectDB = require("./db");

const app = express();
connectDB();

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.get("/", (req, res) => {
    res.send("Hello World");
});

app.use("/api/projects", require("./routes/projects"));
app.use("/api/plans", require("./routes/plans"));
app.use("/api/tasks", require("./routes/tasks"));
app.use("/api/documents", require("./routes/documents"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});