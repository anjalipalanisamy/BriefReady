import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { meApi } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Avatar";
import { Alert, Field, PASSWORD_HINT, PASSWORD_RULE, PasswordInput, SubmitButton, TextInput, linkClass } from "../components/AuthUi";

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

function Card({ title, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
      {children}
    </section>
  );
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const fileRef = useRef(null);

  const [avatarMsg, setAvatarMsg] = useState(null);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const [name, setName] = useState(user.fullName);
  const [nameMsg, setNameMsg] = useState(null);
  const [nameBusy, setNameBusy] = useState(false);

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErrors, setPwErrors] = useState({});
  const [pwMsg, setPwMsg] = useState(null);
  const [pwBusy, setPwBusy] = useState(false);

  async function onPickFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!TYPES.includes(file.type)) return setAvatarMsg({ type: "error", text: "Choose a JPEG, PNG or WebP image." });
    if (file.size > MAX_BYTES) return setAvatarMsg({ type: "error", text: "Image must be 2 MB or smaller." });
    setAvatarBusy(true);
    setAvatarMsg(null);
    try {
      updateUser(await meApi.uploadAvatar(file));
      window.dispatchEvent(new Event("avatar:changed"));
      setAvatarMsg({ type: "success", text: "Profile picture updated." });
    } catch (err) {
      setAvatarMsg({ type: "error", text: err.message });
    } finally {
      setAvatarBusy(false);
    }
  }

  async function onRemoveAvatar() {
    setAvatarBusy(true);
    setAvatarMsg(null);
    try {
      updateUser(await meApi.deleteAvatar());
      window.dispatchEvent(new Event("avatar:changed"));
      setAvatarMsg({ type: "success", text: "Profile picture removed." });
    } catch (err) {
      setAvatarMsg({ type: "error", text: err.message });
    } finally {
      setAvatarBusy(false);
    }
  }

  async function onSaveName(e) {
    e.preventDefault();
    setNameMsg(null);
    if (name.trim().length < 2) return setNameMsg({ type: "error", text: "Enter your full name (at least 2 characters)." });
    setNameBusy(true);
    try {
      updateUser(await meApi.update(name.trim()));
      setNameMsg({ type: "success", text: "Name updated." });
    } catch (err) {
      setNameMsg({ type: "error", text: err.message });
    } finally {
      setNameBusy(false);
    }
  }

  async function onChangePassword(e) {
    e.preventDefault();
    setPwMsg(null);
    const next = {};
    if (!pw.current) next.current = "Enter your current password.";
    if (!PASSWORD_RULE.test(pw.next)) next.next = PASSWORD_HINT;
    if (pw.confirm !== pw.next) next.confirm = "Passwords do not match.";
    setPwErrors(next);
    if (Object.keys(next).length) return;
    setPwBusy(true);
    try {
      const res = await meApi.changePassword(pw.current, pw.next);
      setPw({ current: "", next: "", confirm: "" });
      setPwMsg({ type: "success", text: res.message });
    } catch (err) {
      setPwMsg({ type: "error", text: err.message });
    } finally {
      setPwBusy(false);
    }
  }

  const setPwField = (k) => (e) => setPw((p) => ({ ...p, [k]: e.target.value }));

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950">
      <div className="mx-auto max-w-2xl space-y-6">
        <Link to="/" className={`${linkClass} text-sm`}>← Back to BriefReady</Link>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Your profile</h1>

        <Card title="Profile picture">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar user={user} size={72} />
            <div className="space-y-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={avatarBusy}
                  onClick={() => fileRef.current?.click()}
                  className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {avatarBusy ? "Working…" : "Upload new"}
                </button>
                {user.hasAvatar && (
                  <button
                    type="button"
                    disabled={avatarBusy}
                    onClick={onRemoveAvatar}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Remove
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">JPEG, PNG or WebP, up to 2 MB.</p>
            </div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onPickFile} />
          </div>
          {avatarMsg && <div className="mt-4"><Alert type={avatarMsg.type}>{avatarMsg.text}</Alert></div>}
        </Card>

        <Card title="Details">
          <form onSubmit={onSaveName} noValidate className="space-y-4">
            {nameMsg && <Alert type={nameMsg.type}>{nameMsg.text}</Alert>}
            <Field label="Full name" id="name">
              <TextInput id="name" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Email" id="email">
              <TextInput id="email" value={user.email} disabled readOnly />
            </Field>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {user.emailVerified ? "Email verified." : "Email not verified."} Email address changes are not supported yet.
            </p>
            <SubmitButton loading={nameBusy}>Save changes</SubmitButton>
          </form>
        </Card>

        <Card title="Change password">
          <form onSubmit={onChangePassword} noValidate className="space-y-4">
            {pwMsg && <Alert type={pwMsg.type}>{pwMsg.text}</Alert>}
            <Field label="Current password" id="current" error={pwErrors.current}>
              <PasswordInput id="current" autoComplete="current-password" value={pw.current} onChange={setPwField("current")} />
            </Field>
            <Field label="New password" id="next" error={pwErrors.next}>
              <PasswordInput id="next" autoComplete="new-password" value={pw.next} onChange={setPwField("next")} />
            </Field>
            <Field label="Confirm new password" id="confirm" error={pwErrors.confirm}>
              <PasswordInput id="confirm" autoComplete="new-password" value={pw.confirm} onChange={setPwField("confirm")} />
            </Field>
            <SubmitButton loading={pwBusy}>Update password</SubmitButton>
          </form>
        </Card>
      </div>
    </div>
  );
}