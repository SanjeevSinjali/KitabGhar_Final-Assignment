"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2, X } from "lucide-react";
import { PageHead, Pager, SearchBox, month, tableWrap, td, th } from "../AdminParts";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Button } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { initials } from "@/lib/format";
import { useToast } from "@/lib/toast";

type Row = { _id: string; name: string; email: string; role: "user" | "admin"; provider?: "local" | "google"; createdAt?: string };

const input =
  "h-11 w-full rounded-[10px] border bg-white px-3.5 text-[15px] text-ink outline-none focus:border-brand focus:shadow-[0_0_0_4px_rgba(61,44,141,0.12)]";

function AddUser({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [f, setF] = useState({ name: "", email: "", password: "", role: "user" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setF({ name: "", email: "", password: "", role: "user" });
      setErrors({});
      d.showModal();
    }
    if (!open && d.open) d.close();
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await api("/admin/users", { method: "POST", json: f });
      toast({ message: `${f.name} was added.` });
      onAdded();
      onClose();
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.errors).length) setErrors(err.errors);
      else setErrors({ form: err instanceof Error ? err.message : "Couldn’t add the user." });
    } finally {
      setSaving(false);
    }
  };

  const field = (key: "name" | "email" | "password", label: string, type: string, hint?: string) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`au-${key}`} className="text-sm font-semibold">{label}</label>
      <input
        id={`au-${key}`}
        type={type}
        autoComplete={key === "password" ? "new-password" : "off"}
        value={f[key]}
        onChange={(e) => setF({ ...f, [key]: e.target.value })}
        aria-invalid={!!errors[key]}
        className={`${input} ${errors[key] ? "border-danger" : "border-line-strong"}`}
      />
      {errors[key] ? (
        <span role="alert" className="flex gap-1.5 text-[13px] text-danger"><AlertCircle className="size-4 shrink-0" aria-hidden />{errors[key]}</span>
      ) : (
        hint && <span className="text-[13px] text-muted">{hint}</span>
      )}
    </div>
  );

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-labelledby="au-title"
      className="m-auto w-[min(480px,calc(100%-48px))] rounded-[20px] border-0 bg-white p-7 text-ink shadow-[0_30px_70px_rgba(27,24,48,0.3)] backdrop:bg-ink/45"
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="au-title" className="font-display text-[22px] font-bold">Add user</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-muted hover:bg-cream">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        {field("name", "Full name", "text")}
        {field("email", "Email", "email")}
        {field("password", "Temporary password", "password", "At least 6 characters. They can change it from Account settings.")}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="au-role" className="text-sm font-semibold">Role</label>
          <select id="au-role" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} className={`${input} border-line-strong`}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        {errors.form && <p role="alert" className="rounded-xl bg-[#FDF3F2] p-3 text-sm text-danger">{errors.form}</p>}
        <div className="mt-2 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>Create user</Button>
        </div>
      </form>
    </dialog>
  );
}

export default function AdminUsers() {
  const toast = useToast();
  const { user: me } = useAuth();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ users: Row[]; total: number; pages: number } | null>(null);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    document.title = "Users · Admin · KitabGhar";
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      const p = new URLSearchParams({ page: String(page) });
      if (q.trim()) p.set("q", q.trim());
      api<{ users: Row[]; total: number; pages: number }>(`/admin/users?${p}`)
        .then((d) => {
          setData(d);
          setError("");
        })
        .catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [q, page, reload]);

  const toggleRole = async (u: Row) => {
    const role = u.role === "admin" ? "user" : "admin";
    try {
      const d = await api<{ message: string }>(`/admin/users/${u._id}/role`, { method: "PATCH", json: { role } });
      toast({ message: `${u.name}: ${d.message}` });
      setReload((r) => r + 1);
    } catch (e) {
      toast({ message: e instanceof Error ? e.message : "Couldn’t change the role." });
    }
  };

  const remove = async () => {
    if (!removing) return;
    setBusy(true);
    try {
      await api(`/admin/users/${removing._id}`, { method: "DELETE" });
      toast({ message: `${removing.name} was removed.` });
      setReload((r) => r + 1);
    } catch (e) {
      toast({ message: e instanceof Error ? e.message : "Couldn’t remove the user." });
    } finally {
      setRemoving(null);
      setBusy(false);
    }
  };

  return (
    <>
      <PageHead
        title="Users"
        sub={data ? `${data.total} ${data.total === 1 ? "person" : "people"}` : " "}
        action={<Button onClick={() => setAdding(true)}>+ Add user</Button>}
      />

      <div className="mb-4 flex">
        <SearchBox id="adm-users-q" value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search by name or email" />
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl bg-[#FDF3F2] p-4 text-danger">{error}</p>}
      {!data && !error && <Loader2 className="mx-auto mt-10 size-7 animate-spin text-muted" aria-label="Loading" />}

      {data && (
        <div className={tableWrap}>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th scope="col" className={th}>Name</th>
                <th scope="col" className={th}>Email</th>
                <th scope="col" className={th}>Role</th>
                <th scope="col" className={th}>Signs in with</th>
                <th scope="col" className={th}>Joined</th>
                <th scope="col" className={th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {data.users.map((u) => {
                const self = u._id === me?._id;
                const admin = u.role === "admin";
                return (
                  <tr key={u._id}>
                    <td className={td}>
                      <span className="flex items-center gap-2.5">
                        <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-tint text-xs font-bold text-brand">{initials(u.name)}</span>
                        <strong className="font-semibold">{u.name}{self && <span className="ml-1.5 font-normal text-muted">(you)</span>}</strong>
                      </span>
                    </td>
                    <td className={td}>{u.email}</td>
                    <td className={td}>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${admin ? "bg-warn-tint text-warn" : "bg-brand-tint text-brand"}`}>{admin ? "Admin" : "User"}</span>
                    </td>
                    <td className={td}>{u.provider === "google" ? "Google" : "Email"}</td>
                    <td className={td}>{month(u.createdAt)}</td>
                    <td className={`${td} whitespace-nowrap text-right`}>
                      {!self && (
                        <>
                          <button type="button" onClick={() => toggleRole(u)} className="mr-3 cursor-pointer border-0 bg-transparent text-sm font-semibold text-brand hover:underline">
                            {admin ? "Make user" : "Make admin"}
                          </button>
                          <button type="button" onClick={() => setRemoving(u)} aria-label={`Remove ${u.name}`} className="cursor-pointer border-0 bg-transparent text-sm font-semibold text-danger hover:underline">
                            Remove
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {data.users.length === 0 && <p className="p-8 text-center text-[15px] text-muted">No one matches your search.</p>}
        </div>
      )}
      {data && <Pager page={page} pages={data.pages} onPage={setPage} />}

      <AddUser open={adding} onClose={() => setAdding(false)} onAdded={() => setReload((r) => r + 1)} />
      <ConfirmDialog
        open={!!removing}
        title={`Remove ${removing?.name ?? ""}?`}
        text="Their account will be deleted and they won’t be able to log in. This can’t be undone."
        confirmLabel="Remove user"
        loading={busy}
        onConfirm={remove}
        onCancel={() => setRemoving(null)}
      />
    </>
  );
}
