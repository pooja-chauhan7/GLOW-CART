
import {
  LuSparkles,
  LuX,
  LuGripVertical,
  LuChevronRight,
  LuLogOut,
} from "react-icons/lu";


function AdminSidebar({
  sidebarOpen,
  setSidebarOpen,
  orderedNavigation,
  draggedItem,
  setDraggedItem,
  reorderNavigation,
  activePage,
  changePage,
  productsCount,
  handleLogout,
}) {
  return (
    <>
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 flex-col overflow-y-auto overscroll-contain border-r border-pink-100 bg-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center gap-3 border-b border-gray-100 px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pink-600 text-white shadow-lg shadow-pink-200">
            <LuSparkles size={23} />
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-gray-900">
              Glow <span className="text-pink-600">Cart</span>
            </h1>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
              Admin workspace
            </p>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto rounded-lg p-1 text-gray-500 lg:hidden"
            aria-label="Close menu"
          >
            <LuX size={20} />
          </button>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
            Main menu
          </p>

          <nav className="space-y-1">
            {orderedNavigation.map(({ name, icon: Icon }) => (
              <button
                key={name}
                draggable
                onDragStart={() => setDraggedItem(name)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => reorderNavigation(name)}
                onDragEnd={() => setDraggedItem(null)}
                onClick={() => changePage(name)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                  activePage === name
                    ? "bg-pink-600 text-white shadow-lg shadow-pink-200"
                    : "text-gray-500 hover:bg-pink-50 hover:text-pink-700"
                } ${draggedItem === name ? "opacity-50" : ""}`}
              >
                <LuGripVertical size={15} className="shrink-0 opacity-50" />
                <Icon size={19} />

                <span>{name}</span>

                {name === "Products" && (
                  <span
                    className={`ml-auto rounded-lg px-2 py-0.5 text-xs ${
                      activePage === name
                        ? "bg-white/20 text-white"
                        : "bg-pink-50 text-pink-600"
                    }`}
                  >
                    {productsCount}
                  </span>
                )}

                {activePage === name && (
                  <LuChevronRight className="ml-auto" size={16} />
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-2xl bg-gradient-to-br from-pink-50 to-purple-50 p-4">
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-pink-600 shadow-sm">
              <LuSparkles size={18} />
            </div>

            <p className="text-sm font-bold text-gray-800">
              Glow Cart Admin
            </p>

            <p className="mt-1 text-xs leading-5 text-gray-500">
              Manage your beauty store from one place.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="mt-4 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50"
          >
            <LuLogOut size={19} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
