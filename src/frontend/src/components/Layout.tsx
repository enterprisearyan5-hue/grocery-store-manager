import {
  Bell,
  CalendarDays,
  FileText,
  LayoutDashboard,
  Leaf,
  Package,
  Receipt,
  Settings,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import type { Page } from "../App";

const navItems: { id: Page; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "customers", label: "Customers", icon: Users },
  { id: "create-bill", label: "Create Bill", icon: FileText },
  { id: "bills", label: "Bills", icon: Receipt },
  { id: "monthly", label: "Monthly Billing", icon: CalendarDays },
];

interface LayoutProps {
  children: ReactNode;
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export default function Layout({
  children,
  currentPage,
  onNavigate,
}: LayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside
        className="w-64 flex-shrink-0 flex flex-col"
        style={{ background: "#0F1B24" }}
      >
        {/* Brand */}
        <div
          className="px-6 py-6 border-b"
          style={{ borderColor: "rgba(255,255,255,0.08)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: "oklch(var(--primary))" }}
            >
              <Leaf size={18} color="white" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm leading-tight">
                GreenGrocer
              </p>
              <p
                className="text-xs"
                style={{ color: "rgba(255,255,255,0.45)" }}
              >
                Admin Panel
              </p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = currentPage === id;
            return (
              <button
                key={id}
                type="button"
                data-ocid={`nav.${id}.link`}
                onClick={() => onNavigate(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active ? "text-white" : "hover:bg-white/5"
                }`}
                style={
                  active
                    ? { background: "oklch(var(--primary))", color: "white" }
                    : { color: "rgba(255,255,255,0.6)" }
                }
              >
                <Icon size={16} />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Bottom */}
        <div
          className="px-3 py-4 border-t"
          style={{ borderColor: "rgba(255,255,255,0.08)" }}
        >
          <button
            type="button"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors hover:bg-white/5"
            style={{ color: "rgba(255,255,255,0.5)" }}
          >
            <Settings size={16} />
            Settings
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 bg-card border-b border-border flex items-center justify-between px-6 flex-shrink-0">
          <h1 className="text-sm font-semibold text-foreground">
            {navItems.find((n) => n.id === currentPage)?.label ?? "Dashboard"}
          </h1>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors"
            >
              <Bell size={16} className="text-muted-foreground" />
            </button>
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white"
              style={{ background: "oklch(var(--primary))" }}
            >
              A
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-background p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
