import express from "express";
import { generate } from "./chatBot.js";
import cors from "cors";
const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
    res.send("Welcome to ChatMPT Server");
});

app.post("/chat", async (req, res) => {
    const { message, threadId } = req.body;

    // todo todo: validate above fields

    if (!message) {
        return res.status(400).json({ error: "message field is required" });
    }

    if (!threadId) {
        return res.status(400).json({ error: "threadId field is required" });
    }

    console.log("message received:", message);

    const result = await generate(message);

    res.json({
        Message: result,
    });
});

app.listen(port, () => {
    console.log(` app listening on port ${port}`);
});
