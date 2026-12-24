import { createFileRoute, Link } from "@tanstack/react-router";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";
import { Mark } from "@/components/gods/mark";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-6 px-5 py-10">
      <div className="flex items-center gap-3">
        <Mark />
        <div>
          <p className="text-xs uppercase tracking-wide text-mute">GODS Jupiter Perps</p>
          <h1 className="text-2xl font-semibold">Account book</h1>
        </div>
      </div>
      <p className="text-sm text-mute">
        Sign-in saves the paper book to your account. It does not create a trading key, and it cannot arm mainnet.
      </p>
      {authEnabled ? (
        <div className="flex flex-col gap-3">
          {GROK_PROVIDERS.map((provider) => (
            <button
              key={provider.providerId}
              type="button"
              onClick={() => signIn(provider.providerId, { callbackURL: "/" })}
              className="min-h-11 rounded-card border border-line bg-panel px-4 text-sm font-medium text-ink"
            >
              Continue with {provider.label}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-mute">Sign-in is off in this build.</p>
      )}
      <Link to="/" className="text-sm text-signal">
        Back to the desk
      </Link>
    </main>
  );
}
