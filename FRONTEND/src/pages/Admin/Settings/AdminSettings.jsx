
import { LuCircleUserRound } from "react-icons/lu";

function AdminSettings({ onLogout }) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold">
        Admin Settings
      </h2>

      <section className="rounded-2xl border bg-white p-6">
        <div className="flex items-center gap-4">
          <LuCircleUserRound
            size={25}
            className="text-pink-600"
          />

          <div>
            <h3 className="font-bold">Admin Session</h3>
            <p className="mt-1 text-sm text-gray-500">
              Sign out from your current account.
            </p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="mt-5 rounded-xl bg-red-50 px-5 py-3 text-sm font-bold text-red-600"
        >
          Logout
        </button>
      </section>

      <section className="rounded-2xl border bg-white p-6">
        <h3 className="font-bold">Store Information</h3>
        <p className="mt-2 text-sm text-gray-500">
          Glow Cart · Beauty and skincare ecommerce.
        </p>
      </section>
    </div>
  );
}

export default AdminSettings;