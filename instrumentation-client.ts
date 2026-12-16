import * as Sentry from '@sentry/nextjs';
import { sentryBaseOptions } from './lib/sentry-options';

Sentry.init({
  ...sentryBaseOptions,
  integrations: [
    // Replays mask all text and inputs and block media by default.
    Sentry.replayIntegration(),
  ],
  // Only record a replay when an error happens, never whole sessions.
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 1.0,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
