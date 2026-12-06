export async function api(path, { token, method = 'GET', body } = {}) {
  // 1. Execute the fetch request with configured headers and body
  const response = await fetch(path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      // Conditionally add the Authorization header if a token is provided
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    // Stringify the body object if it exists, otherwise leave it undefined
    body: body ? JSON.stringify(body) : undefined,
  })

  // 2. Safely parse the response body as JSON. 
  // If parsing fails (e.g., empty response or invalid JSON), fallback to an empty object.
  const data = await response.json().catch(() => ({}))

  // 3. If the HTTP status code indicates failure (not 2xx), throw an Error
  if (!response.ok) {
    throw new Error(data.error || 'Request failed')
  }

  // 4. Return the successful response data
  return data
}
