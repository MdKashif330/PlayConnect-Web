/**
 * Accounts created before OTP signup only carry the old `isApproved` flag; the
 * backend migrates them to `isVerified` on their next login, so treat either
 * flag as an active account.
 */
export const isAccountVerified = (person) =>
  Boolean(person?.isVerified || person?.isApproved);
