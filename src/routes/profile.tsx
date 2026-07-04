import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/profile")({ component: ProfilePage });

function ProfilePage() {
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Profile & security</h1>
      <div className="rounded-xl border border-border bg-card p-6" style={{ boxShadow: "var(--shadow-soft)" }}>
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-full grid place-items-center text-primary-foreground text-lg font-semibold" style={{ background: "var(--gradient-hero)" }}>JW</div>
          <div>
            <div className="font-medium">Jordan Walker</div>
            <div className="text-sm text-muted-foreground">jordan.walker@example.com</div>
          </div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 text-sm">
          <Field label="Phone" value="+1 (415) 555-0199" />
          <Field label="Address" value="288 Market St, San Francisco" />
          <Field label="2-factor auth" value="Enabled — Authenticator app" />
          <Field label="Login alerts" value="On" />
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1">{value}</div>
    </div>
  );
}