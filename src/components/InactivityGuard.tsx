import { useInactivityTimeout } from '@/hooks/useInactivityTimeout';

/**
 * Invisible component that activates the inactivity auto-logout timer.
 * Place this once inside AuthProvider so it can access the auth context.
 */
const InactivityGuard = () => {
  useInactivityTimeout();
  return null;
};

export default InactivityGuard;
