import { useEffect } from 'react';

interface VideoAdModalProps {
  visible: boolean;
  onComplete: () => void;
  adUnitId?: string;
}

/**
 * VideoAdModal
 * Google Mobile Ads has been removed.
 * Immediately invokes onComplete() when visible is true so the user is never blocked.
 */
export const VideoAdModal = ({ visible, onComplete }: VideoAdModalProps) => {
  useEffect(() => {
    if (visible) {
      onComplete();
    }
  }, [visible, onComplete]);

  return null;
};
