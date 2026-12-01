import { useEffect, useState } from "react";
import { LuX, LuSend } from "react-icons/lu";

function ReviewReplyModal({ review, onClose, onSubmit, loading }) {
  const [reply, setReply] = useState("");

  useEffect(() => {
    setReply(review?.adminReply || "");
  }, [review]);

  if (!review) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!reply.trim()) return;

    onSubmit(review._id, reply.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">
            Reply to Review
          </h2>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <LuX size={20} />
          </button>
        </div>

        <div className="mb-4 rounded-xl bg-gray-50 p-4">
          <p className="font-semibold text-gray-800">
            {review.user?.name || "Customer"}
          </p>

          <p className="mt-2 text-sm text-gray-600">
            {review.comment}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Your Reply
          </label>

          <textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={4}
            maxLength={1000}
            placeholder="Write your reply..."
            className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-pink-400"
            required
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {reply.length}/1000
          </p>

          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !reply.trim()}
              className="flex items-center gap-2 rounded-lg bg-pink-600 px-5 py-2 text-sm font-semibold text-white hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LuSend size={16} />
              {loading ? "Saving..." : "Save Reply"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

export default ReviewReplyModal;