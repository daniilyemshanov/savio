import { CONFIG } from "../config.js";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 py-8 text-center text-sm text-zinc-500">
      <div className="container-page">© 2026 {CONFIG.STORE_NAME}</div>
    </footer>
  );
}
