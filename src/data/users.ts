/**
 * SauceDemo test users. The password is the public demo password shown on the
 * SauceDemo login page; it can be overridden with an environment variable.
 */
export const PASSWORD = process.env.SAUCE_PASSWORD ?? 'secret_sauce';

export const USERS = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
  error: 'error_user',
  visual: 'visual_user',
} as const;

export const CUSTOMER = { firstName: 'Ana', lastName: 'Tester', postalCode: '10115' };

/** Where the logged-in session of standard_user is saved by tests/auth.setup.ts. */
export const STORAGE_STATE = '.auth/standard_user.json';
