"use client";

import { useState, useTransition } from "react";
import { openBillingPortal, startCheckout } from "@/app/actions/billing";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";

function RedirectButton({
  run,
  label,
  variant,
  className,
}: {
  run: () => Promise<{ error: string }>;
  label: string;
  variant?: ButtonProps["variant"];
  className?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function go() {
    setError(null);
    startTransition(async () => {
      const result = await run();
      setError(result.error);
    });
  }

  return (
    <div className={cn("space-y-2", className)}>
      <Button variant={variant} disabled={pending} onClick={go} className="w-full">
        {pending ? "Redirecting…" : label}
      </Button>
      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function CheckoutButton({
  tier,
  label,
  variant,
  className,
}: {
  tier: string;
  label: string;
  variant?: ButtonProps["variant"];
  className?: string;
}) {
  return <RedirectButton run={() => startCheckout(tier)} label={label} variant={variant} className={className} />;
}

export function ManageBillingButton({ className }: { className?: string }) {
  return (
    <RedirectButton run={openBillingPortal} label="Manage billing" variant="secondary" className={className} />
  );
}
