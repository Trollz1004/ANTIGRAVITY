/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StrictMode, lazy, Suspense, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AlertTriangle, Home, RotateCw } from 'lucide-react';
import LandingPage, { PublicSupportPage } from './App';
import { Login } from './app/pages/Login';
import { Register } from './app/pages/Register';
import { ForgotPassword } from './app/pages/ForgotPassword';
import { ResetPassword } from './app/pages/ResetPassword';
import { Creators } from './app/pages/Creators';
import { RemoveImage } from './app/pages/RemoveImage';
import { AuthGuard } from './app/AuthGuard';
import { AppShell } from './app/AppShell';
import { Matches } from './app/pages/Matches';
import { Inbox } from './app/pages/Inbox';
import { ProfileSetup } from './app/pages/ProfileSetup';
import { CheckoutReturnRedirect } from './app/components/CheckoutReturnRedirect';
import { Chat } from './app/pages/Chat';
import { VideoCallPage } from './app/pages/VideoCall';
import { Events } from './app/pages/Events';

import { capturePartnerId, captureShortLink } from './lib/partnerAttribution';
import { captureSignupSource } from './lib/signupSource';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SkeletonLoader } from './components/SkeletonLoader';
import './index.css';

// Lazy-loaded heavy components — loaded on demand to reduce initial bundle
const CommunityTab = lazy(() => import('./components/CommunityTab'));
const ChatWindow = lazy(() => import('./components/ChatWindow'));
const VideoChat = lazy(() => import('./components/VideoChat'));

const LazyDataPrivacyDashboard = lazy(
  () => import('./components/DataPrivacyDashboard')
);
const LazyVolunteerHub = lazy(() => import('./components/VolunteerHub'));
const LazySolarFlareSOS = lazy(() => import('./components/SolarFlareSOS'));
const LazyMeetupsDiscovery = lazy(
  () => import('./components/MeetupsDiscovery')
);
const LazyLoveBot = lazy(() => import('./components/LoveBot'));
const LazyRoyaltyDeck = lazy(() => import('./components/RoyaltyDeck'));
const LazySocialBoards = lazy(() => import('./components/SocialBoards'));
const LazyLoveBotPage = lazy(() => import('./app/pages/LoveBotPage'));
const LazyVolunteering = lazy(() => import('./app/pages/Volunteering'));
const LazyCosmicWall = lazy(() => import('./components/CosmicWall'));
const LazyDiscover = lazy(() => import('./app/pages/Discover'));
const LazyBoards = lazy(() => import('./app/pages/Boards'));
const LazyUsaChat = lazy(() => import('./app/pages/UsaChat'));
const LazySupport = lazy(() => import('./app/pages/Support'));
const LazyVerify = lazy(() => import('./app/pages/Verify'));
const LazyCheckoutLaunch = lazy(() => import('./app/pages/CheckoutLaunch'));
const LazyCreateStudio = lazy(() => import('./app/pages/CreateStudio'));
const LazyAnimatedAvatar = lazy(() => import('./app/pages/AnimatedAvatar'));
const LazyPreOrder = lazy(() => import('./app/pages/PreOrder'));
const LazyPayMethods = lazy(() => import('./app/pages/PayMethods'));
const LazyVideoLobby = lazy(() => import('./app/pages/VideoLobby'));
const LazyFounderAffiliates = lazy(
  () => import('./app/pages/FounderAffiliates')
);

const LazySafetyDesk = lazy(() => import('./app/pages/SafetyDesk'));

function PageErrorFallback({
  errorId,
  resetError,
}: {
  errorId: string;
  resetError: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-12">
      <div className="glass-strong glass-highlight max-w-lg rounded-[2rem] p-8 text-center animate-scale-in">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-[1.5rem] border-4 border-[#111111] bg-[#111111] text-white shadow-[8px_8px_0_0_#ff4f00]">
          <AlertTriangle size={32} className="text-[#ff4f00]" />
        </div>
        <div className="app-kicker mb-3">Page Error</div>
        <h2 className="app-title mb-3">this page crashed.</h2>
        <p className="app-subtitle mx-auto max-w-sm">
          Something went wrong loading this page. You can try again or go back
          home.
        </p>
        <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a8478]">
          Error ID: {errorId.slice(0, 8)}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={resetError}
            className="app-button-accent px-6 py-3 text-sm"
          >
            <RotateCw size={16} /> Try Again
          </button>
          <a
            href="/"
            className="app-button-dark px-6 py-3 text-sm no-underline"
          >
            <Home size={16} /> Go Home
          </a>
        </div>
      </div>
    </div>
  );
}

function NotFoundPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Page Not Found (404) | YouAndINotAI';

    let robotsMeta = document.head.querySelector(
      'meta[name="robots"]'
    ) as HTMLMetaElement | null;
    const created = !robotsMeta;
    const previousContent = robotsMeta?.getAttribute('content') ?? null;

    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex');

    return () => {
      document.title = previousTitle;
      if (created) {
        robotsMeta?.remove();
      } else if (robotsMeta && previousContent !== null) {
        robotsMeta.setAttribute('content', previousContent);
      }
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#0A0B0D] px-4 py-12 text-[#F4F1EA]">
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-2xl items-center justify-center">
        <div className="glass-strong w-full rounded-xl p-8 text-center md:p-10">
          <div className="app-kicker mb-3">404 · Page Not Found</div>
          <h1 className="app-title mx-auto max-w-xl">
            This page does not exist.
          </h1>
          <p className="app-subtitle mx-auto mt-4 max-w-xl">
            The link you followed may be broken or the page may have moved.
            Return to the home page or create an account to continue.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="app-button-accent px-6 py-3 text-sm no-underline"
            >
              <Home size={16} /> Back to Home
            </Link>
            <Link
              to="/register"
              className="app-button-outline px-6 py-3 text-sm no-underline"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

// Influencer attribution runs at boot so a ?ref= on ANY landing page is
// captured before the visitor navigates. Without this, arriving on "/" or
// "/pricing" with a ref and then routing to /register client-side would
// lose the value, because that navigation carries no query string.
capturePartnerId(window.location.search);
captureSignupSource();

// Short creator link: /c/<name> saves the code like ?ref= does, then the
// address bar becomes "/" so the visitor sees the home page. A bad name
// saves nothing and still lands on the home page.
if (captureShortLink(window.location.pathname).isShortLink) {
  window.history.replaceState(null, '', '/');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary boundaryName="root">
      <BrowserRouter>
        <ErrorBoundary boundaryName="router">
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/support" element={<PublicSupportPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/creators" element={<Creators />} />
            <Route path="/remove-image" element={<RemoveImage />} />

            {/* Authenticated app routes */}
            <Route element={<AuthGuard />}>
              <Route element={<AppShell />}>
                <Route
                  path="/app"
                  element={
                    <ErrorBoundary
                      boundaryName="page:discover"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazyDiscover />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/lovebot"
                  element={
                    <ErrorBoundary
                      boundaryName="page:lovebot"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazyLoveBotPage />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/matches"
                  element={
                    <ErrorBoundary
                      boundaryName="page:matches"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Matches />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/inbox"
                  element={
                    <ErrorBoundary
                      boundaryName="page:inbox"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Inbox />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/profile"
                  element={
                    <ErrorBoundary
                      boundaryName="page:profile"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <CheckoutReturnRedirect>
                        <ProfileSetup />
                      </CheckoutReturnRedirect>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/chat/:matchId"
                  element={
                    <ErrorBoundary
                      boundaryName="page:chat"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Chat />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/video/:matchId"
                  element={
                    <ErrorBoundary
                      boundaryName="page:video-call"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <VideoCallPage />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/boards"
                  element={
                    <ErrorBoundary
                      boundaryName="page:boards"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazyBoards />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/usa"
                  element={
                    <ErrorBoundary
                      boundaryName="page:usa-chat"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazyUsaChat />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/events"
                  element={
                    <ErrorBoundary
                      boundaryName="page:events"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Events />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/volunteer"
                  element={
                    <ErrorBoundary
                      boundaryName="page:volunteer"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazyVolunteering />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/support"
                  element={
                    <ErrorBoundary
                      boundaryName="page:support"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazySupport />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/privacy"
                  element={
                    <ErrorBoundary
                      boundaryName="page:privacy"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazyDataPrivacyDashboard />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/impact"
                  element={
                    <ErrorBoundary
                      boundaryName="page:impact"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense
                        fallback={
                          <div className="flex min-h-[60vh] items-center justify-center px-6 py-12">
                            <div className="app-subtitle">
                              Loading impact dashboard…
                            </div>
                          </div>
                        }
                      >
                        <CommunityTab />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/verify"
                  element={
                    <ErrorBoundary
                      boundaryName="page:verify"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazyVerify />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/checkout/:tier"
                  element={
                    <ErrorBoundary
                      boundaryName="page:checkout"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazyCheckoutLaunch />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/create"
                  element={
                    <ErrorBoundary
                      boundaryName="page:create"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazyCreateStudio />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/avatar"
                  element={
                    <ErrorBoundary
                      boundaryName="page:avatar"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazyAnimatedAvatar />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/preorder"
                  element={
                    <ErrorBoundary
                      boundaryName="page:preorder"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazyPreOrder />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/pay"
                  element={
                    <ErrorBoundary
                      boundaryName="page:pay"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazyPayMethods />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/video-lobby"
                  element={
                    <ErrorBoundary
                      boundaryName="page:video-lobby"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazyVideoLobby />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/admin/safety"
                  element={
                    <ErrorBoundary
                      boundaryName="page:safety-desk"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazySafetyDesk />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/app/admin/affiliates"
                  element={
                    <ErrorBoundary
                      boundaryName="page:founder-affiliates"
                      fallback={(errorId, reset) => (
                        <PageErrorFallback
                          errorId={errorId}
                          resetError={reset}
                        />
                      )}
                    >
                      <Suspense fallback={<SkeletonLoader />}>
                        <LazyFounderAffiliates />
                      </Suspense>
                    </ErrorBoundary>
                  }
                />
              </Route>
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ErrorBoundary>
        <CookieConsentBanner />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
);
