/**
 * Request header carrying the visitor's IP address from `proxy.ts` to the server.
 *
 * On Netlify, `proxy.ts` runs at the edge and is the last place that sees the visitor's
 * address: the server behind it receives a copy of the request sent from Netlify's own
 * machines, so its `x-nf-client-connection-ip` names Netlify, not the visitor. The proxy
 * therefore copies the real address into this header, and deletes any value the visitor
 * sent, on every page and server action (see the matcher in `proxy.ts`).
 */
export const CLIENT_IP_HEADER = "x-nahnu-client-ip";
