import "dotenv/config";

async function responseAssistant(req, res) {
    const prompt = typeof req.body === "string" ? req.body : req.body?.prompt;
    const apiKey = process.env.AGENTROUTER_API_KEY?.trim();

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
        return res.status(400).json({ error: "Prompt is required" });
    }

    // if (!apiKey) {
    //     return res.status(500).json({
    //         error: "Assistant provider is not configured",
    //         details: "Set AGENTROUTER_API_KEY in the .env file and restart the server.",
    //     });
    // }

    try {
        const response = await fetch(
            process.env.AGENTROUTER_API_URL || "https://agentrouter.org/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${apiKey}`,
                },
                body: JSON.stringify({
                    model: process.env.AGENTROUTER_MODEL || "gpt-5.5",
                    messages: [
                        { role: "system", content: "You are a helpful assistant." },
                        { role: "user", content: prompt.trim() },
                    ],
                }),
            },
        );

        const responseData = await response.json();

        if (response.status === 401 || response.status === 403) {
            return res.status(502).json({
                error: "Assistant provider rejected the API key",
                details: "Check that AGENTROUTER_API_KEY is valid, active, and belongs to the configured provider. Restart the server after updating .env.",
            });
        }

        return res.status(response.status).json(responseData);
    } catch (err) {
        console.error("Error fetching assistant response:", err.message);
        return res.status(502).json({
            error: "Unable to reach the assistant provider",
            details: "Check the provider URL and your network connection.",
        });
    }
}

export default responseAssistant;