import styles from "./AdminUI.module.css";
import { cx } from "../utils/cx.js";
export const fieldCls = cx(styles, "w-full rounded-lg border border-white/10 bg-[#0A0A0B] px-3 py-2 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-[#D9A64E] focus:ring-2 focus:ring-[#D9A64E]/20");

export function Panel({ className = "", children }) {
  return <div className={cx(styles, (`rounded-2xl border border-white/10 bg-[#121215] ${className}`))}>{children}</div>;
}

export function Field({ label, hint, children, className = "" }) {
  return (
    <label className={cx(styles, (`block ${className}`))}>
      <span className={cx(styles, "mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400")}>{label}</span>
      {children}
      {hint && <span className={cx(styles, "mt-1 block text-xs text-zinc-500")}>{hint}</span>}
    </label>
  );
}

export function GoldButton({ className = "", ...p }) {
  return <button type="button" {...p} className={cx(styles, (`btn btn-gold px-5 py-2.5 hover:brightness-110 ${className}`))} />;
}
export function GhostButton({ className = "", ...p }) {
  return (
    <button type="button" {...p}
      className={cx(styles, (`btn border border-white/15 px-4 py-2 text-zinc-200 hover:border-[#D9A64E] hover:text-[#D9A64E] ${className}`))} />
  );
}
