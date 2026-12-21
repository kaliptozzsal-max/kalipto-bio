/*
 * First-party header contract for public POST endpoints.
 *
 * Browsers let our own JS set arbitrary headers on same-origin fetches, while
 * cross-origin requests would need a CORS preflight that this API never
 * answers — so requiring this header blocks naive curl/script submissions and
 * cross-site form spam at zero cost to real visitors. It is deterrence, not a
 * secret: the value ships in the JS bundle by design. Origin checks, rate
 * limits, and validation in the route handlers remain the real defenses.
 */
export const API_CLIENT_HEADER = "x-kalipto-client";
export const API_CLIENT_VALUE = "kalipto-web";
