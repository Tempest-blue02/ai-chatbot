const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const fetch = require("node-fetch");

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check route
app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

/**
 * AI Chat Route
 */
app.post("/chat", async (req, res) => {
    try {
        // Get messages from frontend
        const { messages } = req.body;

        // Check messages
        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({
                error: "messages array is required"
            });
        }

        // Get API key from .env
        const apiKey = process.env.OPENROUTER_API_KEY;

        // Check API key
        if (!apiKey) {
            return res.status(500).json({
                error: "OpenRouter API key is missing"
            });
        }

        // Send request to OpenRouter
        const response = await fetch(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "openai/gpt-4o-mini",
                    messages: messages
                })
            }
        );

        // Read OpenRouter response
        const data = await response.json();

        // Check for OpenRouter errors
        if (!response.ok) {
            console.error("OpenRouter error:", data);

            return res.status(response.status).json({
                error: data.error?.message || "OpenRouter API request failed"
            });
        }

        // Get AI response
        const reply = data.choices[0].message.content;

        // Send response to frontend
        res.json({
            reply: reply
        });

    } catch (error) {
        console.error("Server error:", error);

        res.status(500).json({
            error: "Failed to get AI response"
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});