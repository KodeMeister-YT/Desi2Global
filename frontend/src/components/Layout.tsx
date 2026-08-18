// ============================================================================
// Layout shells: PublicLayout (landing/marketplace/checkout) and
// DashboardLayout (seller/admin sidebar navigation). Buyer-facing pages use
// PublicLayout's top nav; seller/admin use a sidebar dashboard shell.
// ============================================================================

import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 group">
      <div className="h-8 w-8 rounded-lg bg-ink-950 flex items-center justify-center text-white font-bold text-sm">
        D
      </div>
      <span className="font-semibold text-ink-950 tracking-tight">
        DNK Export Kendra
      </span>
    </Link>
  );
}

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f8fa]">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <NavLink
              to="/marketplace"
              className={({ isActive }) =>
                isActive ? "text-ink-950" : "hover:text-ink-950"
              }
            >
              Marketplace
            </NavLink>
            {user?.role === "buyer" && (
              <NavLink
                to="/buyer/orders"
                className={({ isActive }) =>
                  isActive ? "text-ink-950" : "hover:text-ink-950"
                }
              >
                My Orders
              </NavLink>
            )}
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="text-sm text-slate-500 hidden sm:inline">
                  {user.name}
                </span>
                {user.role === "seller" && (
                  <Link
                    to="/seller/dashboard"
                    className="text-sm font-medium text-brand-700 hover:text-brand-800"
                  >
                    Seller Dashboard
                  </Link>
                )}
                {user.role === "admin" && (
                  <Link
                    to="/admin"
                    className="text-sm font-medium text-brand-700 hover:text-brand-800"
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                  className="text-sm text-slate-500 hover:text-ink-950"
                >
                  Log out
                </button>
              </>
            ) : (
              <Link
                to="/seller/login"
                className="text-sm font-medium text-ink-950 border border-slate-300 rounded-lg px-3 py-1.5 hover:bg-slate-50"
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-8 text-sm text-slate-500 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <p>
            DNK Export Kendra &mdash; SIH1413 hackathon prototype. Not affiliated
            with India Post or the Government of India.
          </p>
          <p className="text-xs text-slate-400">
            All DNK / customs / payment integrations shown are simulated.
          </p>
        </div>
      </footer>
    </div>
  );
}

const sellerNavItems = [
  { to: "/seller/dashboard", label: "Dashboard" },
  { to: "/seller/verification", label: "Verification" },
  { to: "/seller/products", label: "Products" },
  { to: "/seller/orders", label: "Orders" },
];

const adminNavItems = [
  { to: "/admin", label: "Overview" },
  { to: "/admin/shipments", label: "Shipments" },
];

export function DashboardLayout({
  children,
  variant,
}: {
  children: React.ReactNode;
  variant: "seller" | "admin";
}) {
  const { user, sellerProfile, logout } = useAuth();
  const navigate = useNavigate();
  const items = variant === "seller" ? sellerNavItems : adminNavItems;

  return (
    <div className="min-h-screen flex bg-[#f7f8fa]">
      <aside className="w-64 shrink-0 border-r border-slate-200 bg-white hidden lg:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-slate-200">
          <Logo />
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/admin"}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-ink-950"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-200">
          <p className="text-xs text-slate-400 mb-1">
            {variant === "seller" ? "Signed in as" : "DNK Operator"}
          </p>
          <p className="text-sm font-medium text-ink-950 truncate">
            {variant === "seller" ? sellerProfile?.businessName ?? user?.name : user?.name}
          </p>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="text-xs text-slate-500 hover:text-ink-950 mt-2"
          >
            Log out
          </button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-slate-200 bg-white lg:hidden">
          <div className="h-16 flex items-center justify-between px-4 sm:px-6">
            <Logo />
            <Link to="/marketplace" className="text-sm text-slate-500">
              Marketplace
            </Link>
          </div>
          {/* Mobile nav: the sidebar above is hidden below the lg breakpoint,
              so seller/admin section links need a mobile-friendly equivalent
              rather than disappearing entirely. */}
          <nav className="flex items-center gap-1 px-4 sm:px-6 pb-2 overflow-x-auto">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/admin"}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium ${
                    isActive
                      ? "bg-brand-50 text-brand-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-ink-950"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>
        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
