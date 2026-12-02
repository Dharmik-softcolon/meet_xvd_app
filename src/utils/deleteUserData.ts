import apiClient from '../api/client';

interface DeleteUserDataResult {
  success: boolean;
  message: string;
}

/**
 * Deletes all user data for the current device from the backend.
 * Uses the shared apiClient, which automatically attaches deviceId
 * to all DELETE requests as a query parameter.
 */
export const deleteUserData = async (_deviceId?: string): Promise<DeleteUserDataResult> => {
  try {
    // Fire both deletions; if one fails, we'll catch below
    await Promise.all([
      apiClient.delete('/history'),
      apiClient.delete('/counter'),
    ]);

    return {
      success: true,
      message: 'All your data has been deleted successfully.',
    };
  } catch (error) {
    console.warn('[DeleteUserData] Failed to delete user data', error);

    return {
      success: false,
      message: 'Failed to delete your data. Please try again.',
    };
  }
};

