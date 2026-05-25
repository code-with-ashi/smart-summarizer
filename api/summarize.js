// api/summarize.js
// This is a Vercel Serverless Function — it runs on the SERVER, not the browser.
// Your API key stays here, hidden from users. ✅

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { text, mode, length } = req.body;

  // Basic validation
  if (!text || text.trim().split(/\s+/).length < 10) {
    return res.status(400).json({ error: "Please provide at least 10 words." });
  }

  // Build the prompt based on mode and length
  const lengthMap = {
    Short: "very brief (2-3 points)",
    Medium: "moderate (4-6 points)",
    Detailed: "thorough (7-10 points)",
  };

  const modePrompts = {
    bullets: `Summarize the following text as ${lengthMap[length]} bullet points. Each bullet should be a crisp, insightful point. Format as: • Point one\n• Point two\netc.`,
    tldr: `Write a TL;DR summary in ${length === "Short" ? "1-2 sentences" : length === "Medium" ? "2-3 sentences" : "4-5 sentences"}. Make it punchy and clear.`,
    eli5: `Explain the following text like I'm 5 years old. Use simple words, fun analogies, and a friendly tone. Keep it ${length === "Short" ? "very short" : length === "Medium" ? "moderate length" : "detailed but still simple"}.`,
    academic: `Provide a ${lengthMap[length]} academic analysis. Structure with: MAIN THESIS, KEY ARGUMENTS, and CONCLUSION sections.`,
    tweet: `Summarize as a tweet (max 280 characters). Make it engaging with relevant hashtags. Output ONLY the tweet text.`,
  };

  const prompt = `${modePrompts[mode] || modePrompts.bullets}\n\nText to summarize:\n"""\n${text}\n"""`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY, // ✅ Stored in Vercel env, never exposed
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system:
          "You are an expert summarizer. Produce clear, insightful, accurate summaries. Follow the exact format requested. Never add preambles like 'Here is your summary' — just output the summary directly.",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await response.json();

    if (data.error) {
      return res.status(500).json({ error: data.error.message });
    }

    const result = data.content.map((c) => c.text || "").join("");
    return res.status(200).json({ result });

  } catch (err) {
    console.error("API Error:", err);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
