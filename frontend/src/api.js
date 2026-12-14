const API_BASE = import.meta.env.VITE_API_URL || "";

export async function fetchHealth() {
  const response = await fetch(`${API_BASE}/health`, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Health check failed (${response.status})`);
  }
  return response.json();
}

export async function fetchMembers() {
  const response = await fetch(`${API_BASE}/members`, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Failed to load team members (${response.status})`);
  }
  const data = await response.json();
  return Array.isArray(data) ? data : data.members || [];
}

export async function updateMemberAvailability(memberId, available) {
  const response = await fetch(`${API_BASE}/members/${memberId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ available }),
  });

  if (!response.ok) {
    let message = `Unable to update availability (${response.status})`;
    try {
      const errorData = await response.json();
      if (errorData && errorData.error) {
        message = errorData.error;
      }
    } catch {
      // Ignore JSON parsing errors on non-JSON error responses
    }
    throw new Error(message);
  }

  return response.json();
}
