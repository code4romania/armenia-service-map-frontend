// Shared Sentry settings for the browser, Node and edge runtimes.
// The DSN is public (it ships to every browser). It defaults to the
// code4romania/qezhet-frontend project on Vercel builds (staging and production);
// elsewhere (local dev, tests) the SDK stays disabled unless
// NEXT_PUBLIC_SENTRY_DSN is set.
const DEFAULT_DSN =
  'https://157594e095cbf64e98149b8b8c9b5dd3@o375441.ingest.us.sentry.io/4512612897718272';

const dsn =
  process.env.NEXT_PUBLIC_SENTRY_DSN ||
  (process.env.NEXT_PUBLIC_VERCEL_ENV ? DEFAULT_DSN : undefined);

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
