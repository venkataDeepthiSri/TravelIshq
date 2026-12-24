const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000"
).replace(/\/$/, "");

const TOKEN_KEY = "travelishq_access_token";

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export function getAccessToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAccessToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const {
    auth = true,
    body,
    headers: customHeaders,
    ...fetchOptions
  } = options;

  const headers = {
    Accept: "application/json",
    ...customHeaders
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...fetchOptions,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const detail = data?.detail;
    const message = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(", ")
      : detail || data?.message || `Request failed (${response.status})`;

    throw new ApiError(message, response.status, data);
  }

  return data;
}

export const api = {
  auth: {
    register: (body) => request("/auth/register", {
      method: "POST",
      body,
      auth: false
    }),
    login: (body) => request("/auth/login", {
      method: "POST",
      body,
      auth: false
    }),
    me: () => request("/auth/me")
  },
  destinations: {
    list: () => request("/destinations/", { auth: false }),
    get: (id) => request(`/destinations/${id}`, { auth: false })
  },
  attractions: {
    listByDestination: (destinationId) => request(
      `/attractions/destination/${destinationId}`,
      { auth: false }
    )
  },
  hotels: {
    listByDestination: (destinationId) => request(
      `/hotels/destination/${destinationId}`,
      { auth: false }
    )
  },
  restaurants: {
    listByDestination: (destinationId) => request(
      `/restaurants/destination/${destinationId}`,
      { auth: false }
    )
  },
  transport: {
    listByDestination: (destinationId) => request(
      `/transport/destination/${destinationId}`,
      { auth: false }
    )
  },
  trips: {
    list: () => request("/trips/"),
    get: (id) => request(`/trips/${id}`),
    create: (body) => request("/trips/", {
      method: "POST",
      body
    }),
    update: (id, body) => request(`/trips/${id}`, {
      method: "PUT",
      body
    }),
    delete: (id) => request(`/trips/${id}`, {
      method: "DELETE"
    })
  },
  itineraries: {
    listByTrip: (tripId) => request(`/itineraries/trip/${tripId}`),
    create: (body) => request("/itineraries/", {
      method: "POST",
      body
    }),
    update: (id, body) => request(`/itineraries/${id}`, {
      method: "PUT",
      body
    }),
    delete: (id) => request(`/itineraries/${id}`, {
      method: "DELETE"
    }),
    generate: (tripId) => request(`/itineraries/generate/${tripId}`, {
      method: "POST"
    })
  },
  bookings: {
    my: () => request("/bookings/my"),
    byTrip: (tripId) => request(`/bookings/trip/${tripId}`),
    create: (body) => request("/bookings/", {
      method: "POST",
      body
    }),
    update: (id, body) => request(`/bookings/${id}`, {
      method: "PUT",
      body
    }),
    cancel: (id) => request(`/bookings/${id}/cancel`, {
      method: "PATCH"
    })
  },
  expenses: {
    listByTrip: (tripId) => request(`/expenses/trip/${tripId}`),
    create: (body) => request("/expenses/", {
      method: "POST",
      body
    }),
    update: (id, body) => request(`/expenses/${id}`, {
      method: "PUT",
      body
    }),
    delete: (id) => request(`/expenses/${id}`, {
      method: "DELETE"
    }),
    summary: (tripId) => request(`/expenses/trip/${tripId}/summary`),
    budget: (tripId) => request(`/expenses/trip/${tripId}/budget`)
  },
  dashboard: {
    myTrips: () => request("/dashboard/my-trips"),
    trip: (tripId) => request(`/dashboard/trips/${tripId}`)
  },
  estimates: {
    trip: (body) => request("/estimates/trip", {
      method: "POST",
      body
    })
  }
};
