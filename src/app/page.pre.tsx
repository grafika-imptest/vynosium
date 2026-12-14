/**
 * Static preview: the root shows the intro directly. The server build
 * redirects / to /test instead (page.srv.tsx) so UTM parameters survive;
 * a static host cannot redirect, and the campaign parameters are read
 * from the URL on the client either way.
 */
export { default, metadata } from "./test/page";
