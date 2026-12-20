"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check } from "lucide-react";
import { Button } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { initials } from "@/lib/format";
import type { User } from "@/lib/types";

const input =
  "h-12 w-full rounded-[10px] border bg-white px-3.5 text-[15px] text-ink outline-none transition focus:border-brand focus:shadow-[0_0_0_4px_rgba(61,44,141,0.12)]";
const card = "flex flex-col gap-5 rounded-[18px] border border-line bg-white p-7";

function Err({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <span id={id} role="alert" className="flex items-start gap-1.5 text-[13px] text-danger">
      <AlertCircle className="mt-px size-4 shrink-0" aria-hidden />
      {msg}
    </span>
  );
}

// ---------- 6 code boxes ----------
function CodeBoxes({ value, onChange, invalid }: { value: string; onChange: (v: string) => void; invalid: boolean }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.padEnd(6, " ").slice(0, 6).split("");

  const set = (i: number, d: string) => {
    const next = digits.slice();
    next[i] = d || " ";
    onChange(next.join("").trimEnd());
  };

  return (
    <div className="flex gap-2">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${i + 1} of 6`}
          aria-invalid={invalid}
          value={d.trim()}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "").slice(-1);
            set(i, v);
            if (v && i < 5) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !d.trim() && i > 0) refs.current[i - 1]?.focus();
            if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
            if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus();
          }}
          onPaste={(e) => {
            const p = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
            if (!p) return;
            e.preventDefault();
            onChange(p);
            refs.current[Math.min(p.length, 5)]?.focus();
          }}
          className={`h-[54px] w-12 rounded-xl border-[1.5px] bg-white text-center font-display text-[22px] font-semibold text-ink outline-none focus:border-brand focus:shadow-[0_0_0_4px_rgba(61,44,141,0.12)] ${invalid ? "border-danger" : "border-line-strong"}`}
        />
      ))}
    </div>
  );
}

export default function ProfileView() {
  const { user, setUser, logout } = useAuth();
  const router = useRouter();
  const u = user as User & { createdAt?: string; provider?: string };

  // ---------- Profile ----------
  const [name, setName] = useState(u.name);
  const [file, setFile] = useState<File | null>(null);
  const [photo, setPhoto] = useState(u.avatar ?? "");
  const [pErrors, setPErrors] = useState<Record<string, string>>({});
  const [pSaving, setPSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => () => (photo.startsWith("blob:") ? URL.revokeObjectURL(photo) : undefined), [photo]);

  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setPErrors({ avatar: "Please choose a JPG or PNG photo." });
    if (f.size > 5 * 1024 * 1024) return setPErrors({ avatar: "That photo is too big. Use one under 5 MB." });
    setPErrors({});
    setSaved(false);
    setFile(f);
    setPhoto(URL.createObjectURL(f));
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setPErrors({});
    setSaved(false);
    setPSaving(true);
    const form = new FormData();
    form.set("name", name);
    if (file) form.set("avatar", file);
    try {
      const d = await api<{ user: User; message: string }>("/auth/profile", { method: "PATCH", form });
      setUser(d.user);
      setFile(null);
      setPhoto(d.user.avatar ?? "");
      setSaved(true);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.errors).length) setPErrors(err.errors);
      else setPErrors({ form: err instanceof Error ? err.message : "Couldn’t save. Please try again." });
    } finally {
      setPSaving(false);
    }
  };

  // ---------- Password ----------
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [code, setCode] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [wErrors, setWErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [changing, setChanging] = useState(false);
  const [wait, setWait] = useState(0);
  const [sentMsg, setSentMsg] = useState("");

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const sendCode = async () => {
    setSending(true);
    setWErrors({});
    try {
      const d = await api<{ message: string }>("/auth/change-password/request-code", { method: "POST" });
      setSentMsg(d.message);
      setStep(1);
      setWait(30);
    } catch (err) {
      setWErrors({ form: err instanceof Error ? err.message : "Couldn’t send the code." });
    } finally {
      setSending(false);
    }
  };

  const changePw = async (e: React.FormEvent) => {
    e.preventDefault();
    setWErrors({});
    if (pw !== pw2) return setWErrors({ confirmPassword: "The two passwords don’t match." });
    setChanging(true);
    try {
      await api("/auth/change-password", { method: "PATCH", json: { code, password: pw, confirmPassword: pw2 } });
      setStep(2);
      setCode("");
      setPw("");
      setPw2("");
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.errors).length) setWErrors(err.errors);
      else setWErrors({ form: err instanceof Error ? err.message : "Couldn’t change the password." });
    } finally {
      setChanging(false);
    }
  };

  const cancelPw = () => {
    setStep(0);
    setCode("");
    setPw("");
    setPw2("");
    setWErrors({});
  };

  const onLogout = async () => {
    await logout();
    router.push("/");
  };

  const google = u.provider === "google";
  const year = u.createdAt ? new Date(u.createdAt).getFullYear() : null;

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6 px-8 pb-[72px] pt-12">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[40px] font-bold leading-[1.1]">Account settings</h1>
        <p className="text-base text-[#4A4658]">Manage your profile and password.</p>
      </div>

      {saved && (
        <div role="status" className="flex items-center gap-3 rounded-[14px] border border-[#B9DFC9] bg-success-tint px-4 py-3.5">
          <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-success text-white">
            <Check className="size-4" strokeWidth={3} aria-hidden />
          </span>
          <span className="text-[15px] text-success">
            <strong>Profile updated.</strong> Your new name and photo show on your listings.
          </span>
        </div>
      )}

      {/* Profile */}
      <form onSubmit={saveProfile} noValidate aria-labelledby="sec-profile" className={card}>
        <h2 id="sec-profile" className="text-lg font-bold">Profile</h2>
        <div className="flex flex-wrap items-center gap-[18px]">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="Your profile photo" className="size-20 rounded-full object-cover" />
          ) : (
            <span aria-hidden className="flex size-20 items-center justify-center rounded-full bg-[#F8E4EE] text-[26px] font-bold text-[#9E2A62]">
              {initials(u.name)}
            </span>
          )}
          <span className="flex flex-col gap-1.5">
            <label
              htmlFor="prof-photo"
              className="inline-flex h-11 cursor-pointer items-center justify-center self-start rounded-[10px] border border-line-strong bg-white px-[22px] text-sm font-semibold text-ink hover:border-brand focus-within:border-brand"
            >
              Change photo
              <input id="prof-photo" type="file" accept="image/png,image/jpeg,image/webp" onChange={onPhoto} className="sr-only" />
            </label>
            <span className="text-[13px] leading-snug text-muted">{file ? file.name : "JPG or PNG. Shown on your listings."}</span>
            <Err id="err-avatar" msg={pErrors.avatar} />
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="prof-name" className="text-sm font-semibold">Full name</label>
          <input
            id="prof-name"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
            }}
            aria-invalid={!!pErrors.name}
            aria-describedby={pErrors.name ? "err-name" : undefined}
            className={`${input} ${pErrors.name ? "border-danger" : "border-line-strong"}`}
          />
          <Err id="err-name" msg={pErrors.name} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="prof-email" className="text-sm font-semibold">Email</label>
          <input id="prof-email" type="email" value={u.email} readOnly aria-describedby="prof-email-hint" className={`${input} border-line-strong !bg-[#F1EDE6] text-[#4A4658]`} />
          <span id="prof-email-hint" className="text-[13px] leading-snug text-muted">You log in with this email. It can’t be changed here.</span>
        </div>

        {pErrors.form && <p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-[15px] text-danger">{pErrors.form}</p>}
        <div>
          <Button type="submit" loading={pSaving}>Save changes</Button>
        </div>
      </form>

      {/* Password */}
      <section aria-labelledby="sec-pw" className={card}>
        <h2 id="sec-pw" className="text-lg font-bold">Password</h2>

        {google ? (
          <p className="text-[15px] leading-relaxed text-body">You sign in with Google, so there’s no password to change.</p>
        ) : step === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-[420px] text-[15px] leading-relaxed text-body">
              To change your password, we’ll email a 6-digit code to <strong>{u.email}</strong> to make sure it’s you.
            </p>
            <Button variant="secondary" onClick={sendCode} loading={sending}>Send code</Button>
          </div>
        ) : step === 1 ? (
          <form onSubmit={changePw} noValidate className="flex flex-col gap-4">
            <p className="text-[15px] text-body">{sentMsg || <>We sent a code to <strong>{u.email}</strong>. It works for 10 minutes.</>}</p>
            <fieldset className="flex flex-col gap-2" aria-describedby={wErrors.code ? "err-code" : undefined}>
              <legend className="mb-2 text-sm font-semibold">6-digit code</legend>
              <CodeBoxes value={code} onChange={setCode} invalid={!!wErrors.code} />
              <Err id="err-code" msg={wErrors.code} />
              <span className="text-[13px] text-muted">
                Didn’t get it?{" "}
                <button type="button" onClick={sendCode} disabled={wait > 0 || sending} className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-brand underline disabled:cursor-default disabled:text-muted disabled:no-underline">
                  {wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
                </button>
              </span>
            </fieldset>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pw-new" className="text-sm font-semibold">New password</label>
                <input id="pw-new" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} aria-invalid={!!wErrors.password} aria-describedby="pw-new-hint" className={`${input} ${wErrors.password ? "border-danger" : "border-line-strong"}`} />
                {wErrors.password ? <Err id="pw-new-hint" msg={wErrors.password} /> : <span id="pw-new-hint" className="text-[13px] text-muted">At least 6 characters.</span>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pw-confirm" className="text-sm font-semibold">Confirm new password</label>
                <input id="pw-confirm" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} aria-invalid={!!wErrors.confirmPassword} aria-describedby={wErrors.confirmPassword ? "err-confirm" : undefined} className={`${input} ${wErrors.confirmPassword ? "border-danger" : "border-line-strong"}`} />
                <Err id="err-confirm" msg={wErrors.confirmPassword} />
              </div>
            </div>
            {wErrors.form && <p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-[15px] text-danger">{wErrors.form}</p>}
            <div className="flex gap-3">
              <Button type="submit" loading={changing}>Update password</Button>
              <Button type="button" variant="secondary" onClick={cancelPw}>Cancel</Button>
            </div>
          </form>
        ) : (
          <div role="status" className="flex flex-wrap items-center justify-between gap-4">
            <span className="flex items-center gap-2.5 text-[15px] text-success">
              <span className="flex size-[30px] items-center justify-center rounded-full bg-success text-white">
                <Check className="size-4" strokeWidth={3} aria-hidden />
              </span>
              <span><strong>Password changed.</strong> Use it next time you log in.</span>
            </span>
            <Button variant="secondary" onClick={cancelPw}>Done</Button>
          </div>
        )}
        {step === 0 && wErrors.form && <p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-[15px] text-danger">{wErrors.form}</p>}
      </section>

      {/* Signed in */}
      <section aria-labelledby="sec-acc" className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-line bg-white px-7 py-5">
        <div className="flex flex-col gap-1">
          <h2 id="sec-acc" className="text-base font-bold">Signed in</h2>
          <span className="text-sm text-muted">
            As {u.email}, with {google ? "Google" : "email and password"}
            {year ? ` · member since ${year}` : ""}
          </span>
        </div>
        <button type="button" onClick={onLogout} className="cursor-pointer border-0 bg-transparent text-[15px] font-bold text-danger hover:underline">
          Log out
        </button>
      </section>
    </div>
  );
}
