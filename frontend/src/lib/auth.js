// Get token from localStorage
export const getToken = () => localStorage.getItem('accessToken');

// Check if user is authenticated
export const isAuthenticated = () => !!getToken();

// Store tokens
export const storeTokens = (accessToken, refreshToken) => {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
};

// Clear tokens
export const clearTokens = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
};
