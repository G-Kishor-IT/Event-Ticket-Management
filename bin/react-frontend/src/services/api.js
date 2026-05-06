/**
 * API Service
 * Handles all HTTP requests to the Spring Boot backend
 */

const API_BASE_URL = '/api';

// Helper to make API calls
async function apiCall(endpoint, options = {}) {
  const defaultOptions = {
    credentials: 'include', // Important for session auth
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const finalOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, finalOptions);
    
    if (!response.ok) {
      const error = new Error(`HTTP Error: ${response.status}`);
      error.status = response.status;
      throw error;
    }

    // Some responses might be empty (204 No Content)
    if (response.status === 204) {
      return { success: true };
    }

    return await response.json();
  } catch (error) {
    console.error(`API Call Failed: ${endpoint}`, error);
    throw error;
  }
}

// ==================== EVENTS ====================

export const getEvents = async () => {
  return apiCall('/events');
};

export const getEventById = async (id) => {
  return apiCall(`/event/${id}`);
};

// ==================== BOOKING ====================

export const createBooking = async (bookingData) => {
  return apiCall('/book', {
    method: 'POST',
    body: JSON.stringify(bookingData),
  });
};

// ==================== OTP ====================

export const getOtpVerificationData = async () => {
  return apiCall('/otp/verify', {
    method: 'GET',
  });
};

export const verifyOtp = async (otp) => {
  return apiCall('/otp/verify', {
    method: 'POST',
    body: JSON.stringify({ otp }),
  });
};

export const resendOtp = async () => {
  return apiCall('/otp/resend', {
    method: 'POST',
  });
};

// ==================== MY TICKETS ====================

export const getMyTickets = async () => {
  return apiCall('/my-tickets');
};

// ==================== AUTH ====================

export const getCurrentUser = async () => {
  try {
    return await apiCall('/auth/user');
  } catch (error) {
    return { authenticated: false };
  }
};

export const registerUser = async (user) => {
  return apiCall('/auth/register', {
    method: 'POST',
    body: JSON.stringify(user),
  });
};

// ==================== TRADITIONAL ENDPOINTS ====================
// These endpoints require form submission or redirect handling

export const loginUser = async (username, password) => {
  // Spring Security login endpoint expects form data
  const formData = new URLSearchParams();
  formData.append('username', username);
  formData.append('password', password);

  const response = await fetch('/login', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString(),
  });

  return response;
};

export const logoutUser = async () => {
  const response = await fetch('/logout', {
    method: 'POST',
    credentials: 'include',
  });

  return response;
};
