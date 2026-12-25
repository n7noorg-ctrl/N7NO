/** The private URL segment of the admin panel, e.g. "/ar/<ADMIN_PATH>/login". */
export function adminPath() {
  const value = process.env.ADMIN_PATH ?? "";
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(value)) {
    throw new Error("ADMIN_PATH must be 6–64 letters, digits, '-' or '_'");
  }
  if (value === "admin") throw new Error("ADMIN_PATH must not be 'admin'");
  return value;
}
