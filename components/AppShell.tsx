"use client";

import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { UNITS } from "@/lib/content";
import Login from "@/components/Login";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const store = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  if (!store.ready) {
    return <div className="loading-screen">Завантаження…</div>;
  }
  if (!store.user) {
    return <Login />;
  }

  const close = () => setOpen(false);
  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  return (
    <div className="app">
      <div className={`backdrop ${open ? "show" : ""}`} onClick={close} />
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="logo">
          <h1>Focus 2</h1>
          <p>English course · B1</p>
        </div>

        <nav className="nav-section">
          <div className="nav-label">Меню</div>
          <Link href="/dashboard" className={`nav-item ${isActive("/dashboard") ? "active" : ""}`} onClick={close}>
            <span className="icon">🏠</span> Головна
          </Link>
          <Link href="/glossary" className={`nav-item ${isActive("/glossary") ? "active" : ""}`} onClick={close}>
            <span className="icon">📖</span> Словник
          </Link>
          <Link href="/progress" className={`nav-item ${isActive("/progress") ? "active" : ""}`} onClick={close}>
            <span className="icon">📊</span> Прогрес
          </Link>
        </nav>

        <nav className="nav-section">
          <div className="nav-label">Юніти</div>
          {UNITS.map((u) => {
            const p = store.unitProgress(u.id);
            const locked = !store.isUnitUnlocked(u.id);
            const active = pathname.startsWith(`/units/${u.id}`);
            return (
              <div key={u.id}>
                <button
                  className={`nav-item ${active ? "active" : ""} ${locked ? "locked" : ""}`}
                  onClick={() => {
                    if (locked) return;
                    router.push(`/units/${u.id}`);
                    close();
                  }}
                >
                  <span className="icon">{locked ? "🔒" : u.icon}</span>
                  <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {u.title}
                  </span>
                  <span className="unit-badge">{p.done}/{p.total}</span>
                </button>
                {!locked && (
                  <div className="progress-bar-mini">
                    <div className="progress-bar-mini-fill" style={{ width: `${p.pct}%` }} />
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <button
            className="user-box"
            onClick={() => {
              if (confirm(`Вийти з акаунта ${store.user!.name}?`)) {
                store.logout();
                router.push("/");
              }
            }}
          >
            <span className="av">{store.user.avatar}</span>
            <span style={{ flex: 1 }}>
              <span className="nm" style={{ display: "block" }}>{store.user.name}</span>
              <span className="st">🔥 {store.streak} дн. поспіль</span>
            </span>
            <span>⎋</span>
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <button className="menu-toggle" onClick={() => setOpen(true)}>☰</button>
          <div style={{ flex: 1 }} />
          <div className="streak-badge">🔥 {store.streak}</div>
        </div>
        {children}
      </main>
    </div>
  );
}
