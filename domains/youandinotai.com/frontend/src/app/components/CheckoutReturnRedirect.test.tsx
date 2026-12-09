import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';

import { CheckoutReturnRedirect } from './CheckoutReturnRedirect';

function WhereAmI() {
  const location = useLocation();
  return <p>{`${location.pathname}${location.search}`}</p>;
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/app/profile"
          element={
            <CheckoutReturnRedirect>
              <p>Profile page</p>
            </CheckoutReturnRedirect>
          }
        />
        <Route path="/app/checkout/:tier" element={<WhereAmI />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('CheckoutReturnRedirect', () => {
  it('sends a buyer coming back on an older Square link to the plan page that checks the payment', () => {
    const { getByText, queryByText } = renderAt(
      '/app/profile?checkout=success&tier=12_month&orderId=O1&transactionId=O1'
    );

    expect(
      getByText(
        '/app/checkout/12_month?status=success&orderId=O1&transactionId=O1'
      )
    ).toBeDefined();
    expect(queryByText('Profile page')).toBeNull();
  });

  it('shows the profile page on every other visit', () => {
    const { getByText } = renderAt('/app/profile');

    expect(getByText('Profile page')).toBeDefined();
  });
});
