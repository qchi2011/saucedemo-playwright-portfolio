/**
 * Saucedemo publishes these credentials on its own login page, so they are public demo
 * data, not secrets. Real projects must read credentials from environment variables.
 */
export const PASSWORD = 'secret_sauce';

export const USERS = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
} as const;

export const PRODUCTS = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltShirt: 'Sauce Labs Bolt T-Shirt',
} as const;

export const CATALOG_SIZE = 6;

/** Messages observed on the live site during recon (2026-12-02). */
export const MESSAGES = {
  lockedOut: 'Epic sadface: Sorry, this user has been locked out.',
  badCredentials: 'Epic sadface: Username and password do not match any user in this service',
  usernameRequired: 'Epic sadface: Username is required',
  passwordRequired: 'Epic sadface: Password is required',
  notLoggedIn: "Epic sadface: You can only access '/inventory.html' when you are logged in.",
  firstNameRequired: 'Error: First Name is required',
  lastNameRequired: 'Error: Last Name is required',
  postalCodeRequired: 'Error: Postal Code is required',
  orderThanks: 'Thank you for your order!',
} as const;

export interface CheckoutInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/** Traceable synthetic data: the suffix is a timestamp so a failing run can be located. */
export function buildCheckoutInfo(tag: string): CheckoutInfo {
  const stamp = Date.now();
  return {
    firstName: `auto_${tag}`,
    lastName: `user_${stamp}`,
    postalCode: '70000',
  };
}
