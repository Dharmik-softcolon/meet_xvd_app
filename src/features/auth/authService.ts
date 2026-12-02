import { useStore } from '../../store/useStore';

// Local storage-based auth service
// Authentication is simulated locally — user data persisted via MMKV

export const loginUser = async (credentials: { email: string; password: string }) => {
  // Simulate local login — accept any credentials
  const user = {
    name: credentials.email.split('@')[0] || 'User',
    email: credentials.email,
  };
  useStore.getState().setUser(user);
  return { success: true, data: user };
};

export const registerUser = async (userData: {
  username: string;
  email: string;
  password: string;
}) => {
  // Simulate local registration
  const user = {
    name: userData.username,
    email: userData.email,
  };
  useStore.getState().setUser(user);
  return { success: true, data: user };
};
