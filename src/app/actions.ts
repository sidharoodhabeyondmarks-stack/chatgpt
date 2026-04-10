"use server";

export async function submitQuery(query: string) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return { error: "API Key not found in .env.local" };
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": "http://localhost:3000", // Optional, for OpenRouter rankings
        "X-Title": "Silver Horizon", // Optional
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "model": "google/gemini-2.0-flash-001", // Default to a fast model
        "messages": [
          {
            "role": "user",
            "content": query
          }
        ]
      })
    });

    const data = await response.json();
    
    if (data.error) {
       return { error: data.error.message || "An error occurred with OpenRouter" };
    }

    return { response: data.choices[0].message.content };
  } catch (err) {
    console.error("OpenRouter Error:", err);
    return { error: "Failed to connect to the intelligence engine." };
  }
}
