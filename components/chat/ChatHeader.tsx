import { IconButton } from "@/components/ui/IconButton";
import { MenuIcon, ShareIcon, SunIcon } from "@/components/ui/icons";

type ChatHeaderProps = {
  onOpenSidebar: () => void;
};

export function ChatHeader({ onOpenSidebar }: ChatHeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-white/15 bg-white/[0.05] px-4 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-2xl md:px-8">
      <div className="flex items-center gap-3">
        <IconButton
          label="Open sidebar"
          onClick={onOpenSidebar}
          className="h-9 w-9 rounded-lg md:hidden"
        >
          <MenuIcon className="h-4 w-4" />
        </IconButton>

        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-gradient-to-br from-cyan-300/75 to-blue-500/80 text-lg font-semibold text-white">
          G
        </div>
        <div>
          <h1 className="text-base font-semibold text-white">Gemini Pro</h1>
          <p className="inline-flex items-center gap-2 text-xs text-white/60">
            <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
            Online
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <IconButton label="Theme" className="h-8 w-8 rounded-lg">
          <SunIcon className="h-4 w-4" />
        </IconButton>
        <IconButton label="Share" className="h-8 w-8 rounded-lg">
          <ShareIcon className="h-4 w-4" />
        </IconButton>
      </div>
    </header>
  );
}
