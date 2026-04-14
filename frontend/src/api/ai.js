export const generateAIResponse = async (prompt) => {
  try {
    const res = await fetch("http://localhost:5000/api/ai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt }),
    });

    // convert response safely
    const data = await res.json();

    console.log("Backend response:", data);

    return data;
  } catch (error) {
    console.error("API Error:", error);
    return { error: "Failed to fetch AI response" };
  }
};
