/**
 * Dynamic configuration utilities for domain-agnostic deployment.
 * Works on any hosting platform (Netlify, Vercel, custom domains, etc.)
 */

export const getBaseUrl = (): string => {
  return window.location.origin;
};

export const getHostname = (): string => {
  return window.location.hostname;
};

export const getCompanyUrl = (slug: string): string => {
  return `${getBaseUrl()}/${slug}`;
};

export const getSocialLinksUrl = (slug: string): string => {
  return `${getBaseUrl()}/links/${slug}`;
};
