import { useEffect, useState } from "react";
import { meApi } from "../lib/api";

function initials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || "?") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export default function Avatar({ user, size = 36 }) {
  const [url, setUrl] = useState(null);
  const [version, setVersion] = useState(0);

  // The Profile page fires this after an upload or removal so every avatar refreshes.
  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    window.addEventListener("avatar:changed", bump);
    return () => window.removeEventListener("avatar:changed", bump);
  }, []);

  useEffect(() => {
    if (!user?.hasAvatar) {
      setUrl(null);
      return undefined;
    }
    let active = true;
    let objectUrl = null;
    meApi
      .avatarBlob()
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => active && setUrl(null));
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [user?.hasAvatar, version]);

  const style = { width: size, height: size, fontSize: Math.round(size * 0.38) };
  if (url) {
    return <img src={url} alt="" style={style} className="shrink-0 rounded-full object-cover" />;
  }
  return (
    <span
      style={style}
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white"
    >
      {initials(user?.fullName)}
    </span>
  );
}