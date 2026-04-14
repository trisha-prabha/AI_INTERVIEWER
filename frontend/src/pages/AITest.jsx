import { useState } from "react";
import { generateAIResponse } from "../api/ai";

const AITest = () => {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    try {
      setLoading(true);
      setResponse("");

      const res = await generateAIResponse(prompt);

      console.log("FULL RESPONSE:", res);

      // SAFE HANDLING (prevents _id crash)
      if (res?.error) {
        setResponse(res.error);
        return;
      }

      // adjust based on backend response
      const aiText =
        res?.response ||
        res?.data?.response ||
        res?.answer ||
        "No response from AI";

      setResponse(aiText);
    } catch (error) {
      console.error(error);
      setResponse("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "600px" }}>
      <h2>AI Interview Test</h2>

      <textarea
        rows={6}
        style={{ width: "100%", padding: "10px" }}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Ask something to AI..."
      />

      <button
        onClick={handleGenerate}
        disabled={loading}
        style={{
          marginTop: "10px",
          padding: "10px 20px",
          cursor: "pointer",
        }}
      >
        {loading ? "Generating..." : "Generate"}
      </button>

      <div style={{ marginTop: "20px" }}>
        <h3>Response:</h3>
        <p>{response}</p>
      </div>
    </div>
  );
};

export default AITest;
