export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Sentry server-side init
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    // Sentry edge init
  }
}
