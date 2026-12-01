
import { AiOutlineLogout } from "react-icons/ai";

function LogoutConfirm({ isOpen, onCancel, onConfirm }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <button
          onClick={onCancel}
          className="absolute right-4 top-4 rounded-full p-2 text-gray-500 hover:bg-pink-50 hover:text-pink-600"
          aria-label="Close popup"
        >
          <X size={20} />
        </button>

        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-pink-100 text-pink-600">
          <AiOutlineLogout size={30} />
        </div>

        <h2 className="text-center text-2xl font-bold text-gray-800">
          Are you sure?
        </h2>

        <p className="mt-3 text-center text-gray-600">
          Are you sure you want to logout from Glow Cart?
        </p>

        <div className="mt-7 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 rounded-xl border border-pink-200 px-4 py-3 font-semibold text-pink-600 transition hover:bg-pink-50"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            className="flex-1 rounded-xl bg-pink-600 px-4 py-3 font-semibold text-white transition hover:bg-pink-700"
          >
            Yes, Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default LogoutConfirm;
