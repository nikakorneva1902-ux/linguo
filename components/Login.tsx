"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

export default function Login() {
  const store = useStore();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const doLogin = (name?: string) => {
    const value = name ?? inputRef.current?.value ?? "";
    store.login(value);
    router.push("/dashboard");
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-logo">F2</div>
        <h1 className="auth-title">Focus 2 English</h1>
        <p className="auth-sub">
          Вивчай англійську за підручником Focus 2 — 8 юнітів, уроки, словник та інтерактивні вправи.
        </p>
        <div className="auth-field">
          <label htmlFor="name">Як тебе звати?</label>
          <input
            id="name"
            ref={inputRef}
            placeholder="Введи ім'я та натисни Enter"
            autoComplete="off"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") doLogin();
            }}
          />
        </div>
        <button className="btn btn-primary btn-block" onClick={() => doLogin()} style={{ marginTop: 6 }}>
          Почати навчання →
        </button>
        <p className="auth-hint">
          🔓 Вхід відкритий для всіх — пароль не потрібен. Прогрес зберігається на цьому пристрої.
        </p>
        {store.recentUsers.length > 0 && (
          <div className="recent">
            <div className="rl">Продовжити як</div>
            {store.recentUsers.map((u) => (
              <button key={u.id} className="recent-chip" onClick={() => doLogin(u.name)}>
                <span className="av">{u.avatar}</span>
                {u.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
