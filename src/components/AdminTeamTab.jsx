import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { OWNER_EMAIL } from "../lib/supabase.js";
import { GhostButton, GoldButton, Panel, fieldCls } from "./AdminUI.jsx";

export default function AdminTeamTab() {
  const { isOwner, admins, appointAdmin, removeAdmin } = useAuth();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!isOwner) return null;

  async function onAdd(e) {
    e.preventDefault();
    setError("");
    setStatus("");
    setBusy(true);
    try {
      const res = await appointAdmin(email);
      if (!res.ok) {
        setError(res.error || "Не удалось назначить администратора");
      } else {
        setStatus(`Администратор ${email.trim().toLowerCase()} назначен`);
        setEmail("");
      }
    } finally {
      setBusy(false);
    }
  }

  async function onRemove(targetEmail) {
    setError("");
    setStatus("");
    const res = await removeAdmin(targetEmail);
    if (!res.ok) setError(res.error || "Ошибка удаления");
    else setStatus(`Администратор ${targetEmail} удалён`);
  }

  return (
    <div className="space-y-5">
      <Panel className="p-5">
        <h2 className="font-display text-lg font-bold text-white">Назначить администратора</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Только владелец ({OWNER_EMAIL}) может назначать и снимать администраторов. Назначенный пользователь должен войти под указанным email.
        </p>

        <form onSubmit={onAdd} className="mt-4 flex flex-wrap gap-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
            required
            className={`${fieldCls} max-w-sm flex-1`}
          />
          <GoldButton type="submit" disabled={busy}>
            {busy ? "Сохраняем…" : "+ Назначить админом"}
          </GoldButton>
        </form>

        {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
        {status && <p role="status" className="mt-3 text-sm text-[#D9A64E]">{status}</p>}
      </Panel>

      <Panel className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Роль</th>
              <th className="px-4 py-3 text-right font-medium">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {admins.map((a) => {
              const ownerRow = a.email.toLowerCase() === OWNER_EMAIL;
              return (
                <tr key={a.email}>
                  <td className="px-4 py-3 font-medium text-white">{a.email}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      ownerRow ? "bg-[#D9A64E]/20 text-[#D9A64E]" : "bg-white/10 text-zinc-300"
                    }`}>
                      {ownerRow ? "Владелец" : "Администратор"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {!ownerRow ? (
                      <GhostButton
                        className="!px-3 !py-1 text-xs hover:!border-red-400 hover:!text-red-300"
                        onClick={() => onRemove(a.email)}
                      >
                        Снять права
                      </GhostButton>
                    ) : (
                      <span className="text-xs text-zinc-500">Постоянный доступ</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
