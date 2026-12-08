const BASE = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');


// ======================================================
// MAIN API FUNCTION
// ======================================================

export async function api(path, options = {}) {
  const token = localStorage.getItem('growvia_token');

  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData
      ? {}
      : { 'Content-Type': 'application/json' }),

    ...(token
      ? { Authorization: `Bearer ${token}` }
      : {}),

    ...options.headers
  };

  // Automatically convert object bodies into JSON.
  const body =
    options.body &&
    !isFormData &&
    typeof options.body !== 'string'
      ? JSON.stringify(options.body)
      : options.body;

  let response;

  try {
    response = await fetch(`${BASE}${path}`, {
  ...options,
  body,
  headers: {
    ...headers,
    'Cache-Control': 'no-cache'
  },
  cache: 'no-store'
});
  }
   catch (error) {
    throw new Error(
      'Unable to connect to Growvia server. Check your internet connection or backend server.'
    );
  }

  // Handle empty or non-JSON responses safely.
  const contentType = response.headers.get('content-type') || '';

  let data;

  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => ({
      message: 'Invalid JSON response from server.'
    }));
  } else {
    data = await response.text().catch(() => '');

    data = {
      message: data || 'Unexpected server response.'
    };
  }

  // Handle expired authentication.
  if (response.status === 401) {
    localStorage.removeItem('growvia_token');

    throw new Error(
      data.message || 'Your session has expired. Please log in again.'
    );
  }

  // Handle other unsuccessful responses.
  if (!response.ok) {
    throw new Error(
      data.message || `Request failed with status ${response.status}.`
    );
  }

  return data;
}


// ======================================================
// DEMO DATA API HELPERS
// ======================================================

// Get demo data preview and current loading status.

export async function getDemoPreview() {
  return api('/demo-data/preview');
}


// Load selected demo sections.

export async function loadDemoData(sections) {
  return api('/demo-data', {
    method: 'POST',
    body: {
      sections
    }
  });
}


// Remove selected demo sections.

export async function removeDemoData(sections) {
  return api('/demo-data', {
    method: 'DELETE',
    body: {
      sections
    }
  });
}


// Load all demo sections.

export async function loadAllDemoData() {
  return loadDemoData([
    'jobs',
    'applications',
    'skills',
    'interviews',
    'roadmap'
  ]);
}


// Remove all demo sections.

export async function removeAllDemoData() {
  return removeDemoData([
    'jobs',
    'applications',
    'skills',
    'interviews',
    'roadmap'
  ]);
}