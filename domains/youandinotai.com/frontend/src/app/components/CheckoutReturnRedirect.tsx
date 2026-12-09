import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { legacyCheckoutReturnPath } from '../../lib/checkoutSession';

/**
 * Square links made before one-link-per-checkout send buyers back to
 * /app/profile?checkout=success&tier=…. Send them on to the plan page, which
 * asks the API to check the payment with Square and shows the result.
 */
export function CheckoutReturnRedirect({ children }: { children: ReactNode }) {
  const location = useLocation();
  const target = legacyCheckoutReturnPath(location.search);
  if (target) {
    return <Navigate to={target} replace />;
  }
  return <>{children}</>;
}

export default CheckoutReturnRedirect;
