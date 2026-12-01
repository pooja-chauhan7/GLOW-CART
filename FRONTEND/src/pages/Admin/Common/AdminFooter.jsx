
import { LuSparkles } from "react-icons/lu";

function AdminFooter() {
  return (
    <footer className="mt-auto border-t border-pink-100 bg-white px-4 py-5 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
        <p className="text-xs text-gray-500">
          © {new Date().getFullYear()} Glow Cart. All rights reserved.
        </p>

        <p className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
          Made with
          <LuSparkles size={14} className="text-pink-500" />
          <span className="font-semibold text-pink-600">
            Glow Cart Admin
          </span>
        </p>
      </div>
    </footer>
  );
}

export default AdminFooter;
