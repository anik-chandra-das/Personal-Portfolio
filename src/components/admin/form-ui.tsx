"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Loader2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Field({ label, name, error, hint, className, children }: { label: string; name: string; error?: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p id={`${name}-error`} className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={pending} className="btn-primary">
      {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} {children}
    </button>
  );
}

export function FormActions({ pending, cancelHref, label = "Save" }: { pending: boolean; cancelHref: string; label?: string }) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
      <Link href={cancelHref} className="btn-outline">Cancel</Link>
      <SubmitButton pending={pending}>{label}</SubmitButton>
    </div>
  );
}

/** Two-step delete (no blocking browser confirm dialog). */
export function DeleteButton({ action, label = "Delete", className }: { action: () => Promise<void>; label?: string; className?: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();
  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className={cn("btn-ghost px-2 text-red-500", className)} aria-label={label}>
        <Trash2 className="h-4 w-4" aria-hidden />
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-1">
      <button type="button" disabled={pending} onClick={() => start(async () => { await action(); setConfirming(false); })} className="btn-danger px-2 py-1 text-xs">
        {pending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Confirm"}
      </button>
      <button type="button" onClick={() => setConfirming(false)} className="btn-ghost px-2 py-1 text-xs">Cancel</button>
    </span>
  );
}

export function ImageField({ name, label, current }: { name: string; label: string; current: string | null }) {
  const [preview, setPreview] = useState<string | null>(current);
  const [removed, setRemoved] = useState(false);
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-surface-2 sm:w-48">
          {preview && !removed ? (
            // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
            <img src={preview} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <span className="grid h-full place-items-center text-xs text-muted">No image</span>
          )}
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <input
            id={name}
            name={name}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
            className="text-sm file:mr-3 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-accent-fg"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) { setPreview(URL.createObjectURL(f)); setRemoved(false); }
            }}
          />
          <span className="text-xs text-muted">PNG, JPG, WebP, GIF or AVIF · max 4 MB</span>
          {current && (
            <label className="inline-flex items-center gap-2 text-xs">
              <input type="checkbox" name={`${name}Remove`} checked={removed} onChange={(e) => setRemoved(e.target.checked)} /> Remove current image
            </label>
          )}
        </div>
      </div>
    </div>
  );
}

/** An on/off switch backed by a real checkbox (submits "on" when checked, nothing when off). */
export function Toggle({ name, label, description, defaultChecked }: { name: string; label: string; description?: string; defaultChecked?: boolean }) {
  return (
    <label className="group inline-flex cursor-pointer items-start gap-3 text-sm">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span
        aria-hidden
        className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full bg-surface-2 ring-1 ring-border transition peer-checked:bg-accent peer-checked:ring-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-4"
      />
      <span>
        <span className="block font-medium">{label}</span>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </span>
    </label>
  );
}
