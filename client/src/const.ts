export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// Generate login URL at runtime so redirect URI reflects the current origin.
export const getLoginUrl = () => {
  const oauthPortalUrl = import.meta.env.VITE_OAUTH_PORTAL_URL;
  const appId = import.meta.env.VITE_APP_ID;
  const redirectUri = `${window.location.origin}/api/oauth/callback`;
  const state = btoa(redirectUri);

  if (!oauthPortalUrl) {
    console.warn("VITE_OAUTH_PORTAL_URL is not set. Falling back to local mock auth path.");
    return `/api/oauth/callback?code=mock_code&state=${state}`; // Immediate fallback for local dev
  }

  try {
    const url = new URL(`${oauthPortalUrl}/app-auth`);
    url.searchParams.set("appId", appId || "");
    url.searchParams.set("redirectUri", redirectUri || "");
    url.searchParams.set("state", state || "");
    url.searchParams.set("type", "signIn");

    return url.toString();
  } catch (e) {
    console.warn("Invalid OAUTH_PORTAL_URL:", oauthPortalUrl);
    return `/api/oauth/callback?code=mock_code&state=${state}`;
  }
};
