You are tasked with building a 'Breaking News Feed' component for our homepage. We have provided a mock API function fetchLatestNews(timestamp) that returns an array of news articles published after the given timestamp.
Requirements:
Initial Load: Fetch the latest 10 articles on mount and display them.
Polling: Poll the API every 10 seconds for new articles.
The UX Constraint (Crucial): If new articles are found during polling, do not immediately prepend them to the list, as this causes a jarring layout shift for users currently reading. Instead, display a button at the top that says 'Load [X] new articles'.
Interaction: Clicking the button should merge the new articles at the top of the feed and hide the button.
Robustness: Handle loading states, API errors gracefully, and ensure there are no memory leaks or race conditions.

