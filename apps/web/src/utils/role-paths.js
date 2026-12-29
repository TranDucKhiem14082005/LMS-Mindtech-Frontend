import { safeInternalPath } from './safe-path.js';

export const homeOf = (role) => `/${role}`;

export function destinationAfterLogin(role, intended) {
  const path = safeInternalPath(intended);
  const home = homeOf(role);
  const belongsToRole = path && (path === home || path.startsWith(`${home}/`) || path.startsWith(`${home}?`));
  return belongsToRole ? path : home;
}
