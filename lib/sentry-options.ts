// Shared Sentry settings for the browser, Node and edge runtimes.
// Without NEXT_PUBLIC_SENTRY_DSN the SDK stays disabled (local dev, tests).
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

export const sentryEnvironment =
  process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ||
  process.env.NEXT_PUBLIC_VERCEL_ENV ||
  process.env.NODE_ENV ||
  'development';

const isProduction = sentryEnvironment === 'production';

export const sentryBaseOptions = {
  dsn,
  enabled: Boolean(dsn),
  environment: sentryEnvironment,
  tracesSampleRate: isProduction ? 0.1 : 1.0,
  // Need reports carry refugees' personal data: keep bodies, cookies, query
  // strings and user identity out of Sentry.
  dataCollection: {
    userInfo: false,
    cookies: false,
    urlQueryParams: false,
    httpBodies: [],
  },
};
