import type { User } from "@/lib/types";

type SidebarUserCardProps = {
  user: User;
};

export function SidebarUserCard({ user }: SidebarUserCardProps) {
  return (
    <div className="rounded-2xl border border-white/20 bg-white/[0.08] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_18px_45px_rgba(6,10,24,0.35)] backdrop-blur-2xl">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-gradient-to-br from-sky-400/90 to-indigo-500/90 text-sm font-semibold text-white">
          {user.name
            .split(" ")
            .map((namePart) => namePart[0])
            .join("")
            .slice(0, 2)}
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{user.name}</p>
          <p className="text-xs text-white/60">{user.plan}</p>
        </div>
      </div>
    </div>
  );
}
