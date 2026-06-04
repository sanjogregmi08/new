You are tasked with building a 'Breaking News Feed' component for our homepage. We have provided a mock API function fetchLatestNews(timestamp) that returns an array of news articles published after the given timestamp.
Requirements:
Initial Load: Fetch the latest 10 articles on mount and display them.
Polling: Poll the API every 10 seconds for new articles.
The UX Constraint (Crucial): If new articles are found during polling, do not immediately prepend them to the list, as this causes a jarring layout shift for users currently reading. Instead, display a button at the top that says 'Load [X] new articles'.
Interaction: Clicking the button should merge the new articles at the top of the feed and hide the button.
Robustness: Handle loading states, API errors gracefully, and ensure there are no memory leaks or race conditions.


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


// NewsFeed.jsx
import React, { useState, useEffect } from 'react';
import { fetchLatestNews } from './mockApi';

export default function NewsFeed() {
  // TODO: Implement the requirements here
  
  return (
    <div className="news-feed">
      <h1>Breaking News</h1>
      {/* TODO: Render your feed and 'New Articles' button here */}
    </div>
  );
}

