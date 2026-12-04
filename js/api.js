// api.js: talks to the API only. It never touches the page.

const API_URL = "https://jsonplaceholder.typicode.com/todos?_limit=10";

// Gets the tasks and returns them as an array
export async function fetchTasks() {
  const response = await fetch(API_URL);

  // fetch does not fail by itself on 404 or 500, so we check
  if (!response.ok) {
    throw new Error("Request failed");
  }

  // Turn the JSON text into a JavaScript array
  return await response.json();
}
