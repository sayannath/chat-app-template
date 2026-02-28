import type { User } from "@/lib/types";
import { IconButton } from "@/components/ui/IconButton";
import {
  LogoutIcon,
  PlusIcon,
  SettingsIcon,
  SparkleIcon,
  XIcon,
} from "@/components/ui/icons";
import { SidebarUserCard } from "./SidebarUserCard";

type SidebarProps = {
  user: User;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onSettingsClick: () => void;
  onLogoutClick: () => void;
};

export function Sidebar({
  user,
  isMobileOpen,
  onCloseMobile,
  onNewChat,
  onSettingsClick,
  onLogoutClick,
}: SidebarProps) {
  return (
    <>
      {isMobileOpen ? (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          className="fixed inset-0 z-20 bg-black/55 backdrop-blur-md md:hidden"
          onClick={onCloseMobile}
        />
      ) : null}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-30 flex h-screen w-80 flex-col border-r border-white/20 bg-gradient-to-b from-slate-900/65 to-slate-950/40 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-2xl transition-transform md:static md:translate-x-0 ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-4 flex items-center justify-between md:hidden">
          <span className="text-sm font-semibold tracking-wide text-white/70">MENU</span>
          <IconButton label="Close sidebar" onClick={onCloseMobile} className="h-8 w-8 rounded-lg">
            <XIcon className="h-4 w-4" />
          </IconButton>
        </div>

        <SidebarUserCard user={user} />

        <button
          type="button"
          onClick={onNewChat}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.11] px-4 py-3 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl transition hover:bg-white/[0.16]"
        >
          <PlusIcon className="h-4 w-4" />
          New Chat
        </button>

        <div className="mt-5 flex-1 overflow-y-auto pr-1">
          <div className="rounded-2xl border border-white/20 bg-white/[0.09] p-4 text-sm text-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-xl">
            Chat history view is disabled.
          </div>
        </div>

        <div className="mt-4 space-y-1 border-t border-white/15 pt-4">
          <button
            type="button"
            onClick={onSettingsClick}
            className="inline-flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/75 transition hover:bg-white/[0.12] hover:text-white"
          >
            <SettingsIcon className="h-4 w-4" />
            Settings
          </button>
          <button
            type="button"
            onClick={onLogoutClick}
            className="inline-flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/75 transition hover:bg-white/[0.12] hover:text-white"
          >
            <LogoutIcon className="h-4 w-4" />
            Log out
          </button>
          <button
            type="button"
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-gradient-to-br from-cyan-300/35 via-sky-400/45 to-blue-500/55 px-4 py-3 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_20px_45px_rgba(12,40,120,0.35)] backdrop-blur-xl transition hover:brightness-110"
          >
            <SparkleIcon className="h-4 w-4" />
            Upgrade to Pro
          </button>
        </div>
      </aside>
    </>
  );
}
