import { AppLogo } from "./logo";

export function Footer() {
  return (
    <footer className="bg-stone-50 border-t border-stone-100 py-12 px-8">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex items-center gap-2 opacity-50">
          <AppLogo size="sm" />
        </div>
        <div className="flex gap-8">
          <span className="text-xs font-medium text-stone-400 hover:text-stone-900 cursor-pointer">
            Support
          </span>
          <span className="text-xs font-medium text-stone-400 hover:text-stone-900 cursor-pointer">
            Privacy
          </span>
          <span className="text-xs font-medium text-stone-400 hover:text-stone-900 cursor-pointer">
            Terms
          </span>
        </div>
        <p className="text-xs text-stone-400">© 2026 AgentTree. All rights reserved.</p>
      </div>
    </footer>
  );
}
