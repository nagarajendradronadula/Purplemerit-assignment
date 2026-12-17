import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

// Shared primitives — style these once from Figma, reuse on every screen.

export function Button(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className="btn btn-primary" {...props} />;
}

export function TextField({
  label,
  error,
  ...props
}: { label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <input className={error ? "input input-error" : "input"} {...props} />
      {error ? <span className="field-error">{error}</span> : null}
    </label>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <div className="card">{children}</div>;
}

export function Modal({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
