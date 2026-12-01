
import { LuCircleAlert, LuX, LuCheck } from "react-icons/lu";

function ConfirmModal({
  isOpen,
  title = "Are you sure?",
  message = "Do you want to continue with this action?",
  onCancel,
  onConfirm,
  confirmText = "Confirm",
  cancelText = "Cancel",
  loading = false,
  danger = false,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
            danger
              ? "bg-red-50 text-red-500"
              : "bg-pink-50 text-pink-500"
          }`}
        >
          <LuCircleAlert size={28} />
        </div>

        <h2 className="mt-5 text-center text-xl font-bold text-gray-900">
          {title}
        </h2>

        <p className="mt-2 text-center text-sm leading-6 text-gray-500">
          {message}
        </p>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
          >
            <LuX size={16} />
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white disabled:opacity-60 ${
              danger
                ? "bg-red-500 hover:bg-red-600"
                : "bg-pink-500 hover:bg-pink-600"
            }`}
          >
            <LuCheck size={16} />
            {loading ? "Please wait..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
