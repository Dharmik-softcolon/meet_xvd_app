import apiClient from './client';
import { getDeviceId } from '../utils/deviceId';

export type AnalyticsAction =
  | 'app_open'
  | 'task_click'
  | 'session_end'
  | 'feature_use';

interface TrackEventParams {
  action: AnalyticsAction;
  task?: string;
  screen?: string;
  sessionDuration?: number;
  metadata?: Record<string, any>;
}

/**
 * Track a single analytics event.
 * Fires and forgets — never blocks UI.
 */
export const trackEvent = async (params: TrackEventParams): Promise<void> => {
  try {
    await apiClient.post('/analytics/track', {
      action: params.action,
      task: params.task || '',
      screen: params.screen || '',
      sessionDuration: params.sessionDuration || 0,
      metadata: params.metadata || {},
    });
  } catch (error) {
    // Silent fail — analytics should never crash the app
    console.warn('[Analytics] Failed to track event:', params.action);
  }
};

/**
 * Track app open event
 */
export const trackAppOpen = async (): Promise<void> => {
  await trackEvent({
    action: 'app_open',
    screen: 'App',
    metadata: {
      openedAt: new Date().toISOString(),
    },
  });
};

/**
 * Track task/feature click from dashboard
 */
export const trackTaskClick = async (
  taskName: string,
  fromScreen: string = 'Dashboard',
): Promise<void> => {
  await trackEvent({
    action: 'task_click',
    task: taskName,
    screen: fromScreen,
  });
};

/**
 * Track feature usage (e.g., quiz completed, reward claimed)
 */
export const trackFeatureUse = async (
  feature: string,
  screen: string,
  metadata?: Record<string, any>,
): Promise<void> => {
  await trackEvent({
    action: 'feature_use',
    task: feature,
    screen,
    metadata,
  });
};

/**
 * Track session end with duration
 */
export const trackSessionEnd = async (
  durationSeconds: number,
): Promise<void> => {
  await trackEvent({
    action: 'session_end',
    sessionDuration: durationSeconds,
    metadata: {
      endedAt: new Date().toISOString(),
    },
  });
};
