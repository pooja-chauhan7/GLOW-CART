
import {
  LuMenu,
  LuStore,
  LuRefreshCw,
  LuBell,
  LuUserRound,
} from "react-icons/lu";

function AdminHeader({
  setSidebarOpen,
  onRefresh,
  activePage = "Dashboard",
  loading = false,
}) {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-pink-100 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={() => setSidebarOpen?.(true)}
          className="rounded-xl border border-pink-100 p-2.5 text-gray-600 transition hover:bg-pink-50 hover:text-pink-600 lg:hidden"
          aria-label="Open sidebar"
        >
          <LuMenu size={21} />
        </button>

        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-gray-400">
            Glow Cart / Admin
          </p>

          <h2 className="mt-1 truncate text-lg font-bold text-gray-900 sm:text-xl">
            {activePage}
          </h2>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading || !onRefresh}
          title="Refresh data"
          aria-label="Refresh data"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:border-pink-200 hover:bg-pink-50 hover:text-pink-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LuRefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
        </button>

        <button
          type="button"
          title="Notifications"
          aria-label="Notifications"
          className="relative hidden h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:bg-pink-50 hover:text-pink-600 sm:flex"
        >
          <LuBell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-pink-500" />
        </button>

        <button
          type="button"
        onClick={() => window.location.href = "/home"}
          className="hidden items-center gap-2 rounded-xl bg-pink-50 px-3 py-2.5 text-sm font-semibold text-pink-700 transition hover:bg-pink-100 sm:flex"
        >
          <LuStore size={17} />
          View Store
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-purple-500 text-white shadow-sm">
          <LuUserRound size={20} />
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
