// mockApi.js
// Do not modify this file.
export const fetchLatestNews = async (sinceTimestamp = 0) => {
    // Simulates network delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    // Randomly simulate an API error (1 in 10 chance)
    if (Math.random() < 0.1) throw new Error("API Timeout");
  
    // Returns dummy data
    return [
      { id: Date.now() + 1, title: `Breaking News ${Date.now() + 1}`, timestamp: Date.now() + 100 },
      { id: Date.now() + 2, title: `Market Update ${Date.now() + 2}`, timestamp: Date.now() + 200 },
    ];
  };