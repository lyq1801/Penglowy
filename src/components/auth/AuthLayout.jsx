import { Penguin } from "@/components/Penguin";

// Full-screen card shared by the auth pages; it sets its own color tokens so it stays readable under any theme.
export function AuthLayout({ icon: Icon, title, subtitle, footer, children, mascot }) {
  return (
    <div className="safe-top safe-bottom safe-x flex min-h-screen items-center justify-center bg-background px-4 py-8 text-foreground">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          {mascot ? (
            <div className="mb-3">
              <Penguin className="mx-auto h-28 w-28" />
              <p className="mt-1 font-display text-2xl font-semibold tracking-tight">penglowy</p>
              <p className="mt-1 text-sm text-muted-foreground">Your money. Your goals. Your little companion.</p>
            </div>
          ) : (
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary">
              <Icon className="h-7 w-7 text-primary-foreground" aria-hidden="true" />
            </div>
          )}
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8">{children}</div>
        {footer && <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>}
      </div>
    </div>
  );
}