
import React from "react";
import {
  LuStar,
  LuCheck,
  LuX,
  LuTrash2,
  LuMessageCircle,
  LuCalendarDays,
} from "react-icons/lu";

const ReviewCard = ({
  review,
  onApprove,
  onReject,
  onReply,
  onDelete,
}) => {
  if (!review) return null;

  const customerName =
    review.user?.name ||
    review.user?.username ||
    "Anonymous Customer";

  const productName =
    review.product?.name || "Product";

  const rating = Number(review.rating || 0);

  const status = (
    review.status ||
    (review.isApproved ? "approved" : "pending")
  ).toLowerCase();

  const formattedDate = review.createdAt
    ? new Date(review.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Date unavailable";

  const statusStyles = {
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    pending: "bg-yellow-100 text-yellow-700",
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition">

      {/* Header */}
      <div className="flex flex-wrap justify-between items-start gap-3">

        <div>
          <h3 className="font-semibold text-gray-800">
            {customerName}
          </h3>

          <p className="text-sm text-gray-500 mt-1">
            {productName}
          </p>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
            statusStyles[status] ||
            "bg-gray-100 text-gray-600"
          }`}
        >
          {status}
        </span>
      </div>

      {/* Rating */}
      <div className="flex items-center gap-1 mt-4">
        {[1, 2, 3, 4, 5].map((star) => (
          <LuStar
            key={star}
            size={17}
            className={
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }
          />
        ))}

        <span className="text-sm text-gray-600 ml-2">
          {rating}/5
        </span>
      </div>

      {/* Comment */}
      <p className="text-gray-700 text-sm leading-6 mt-3 break-words">
        {review.comment || "No review comment available."}
      </p>

      {/* Admin Reply */}
    {review.adminReply && (
  <div className="mt-4 p-3 bg-pink-50 border-l-4 border-pink-400 rounded-lg">
    <p className="text-sm font-semibold text-pink-700">
      Admin Reply
    </p>
    <p className="text-sm text-gray-700 mt-1">
      {review.adminReply}
    </p>
  </div>
)}

      {/* Date */}
      <div className="flex items-center gap-2 text-xs text-gray-500 mt-4">
        <LuCalendarDays size={14} />
        {formattedDate}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-gray-100">

        {status !== "approved" && (
          <button
            onClick={() => onApprove?.(review._id)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 text-sm font-medium"
          >
            <LuCheck size={16} />
            Approve
          </button>
        )}

        {status !== "rejected" && (
          <button
            onClick={() => onReject?.(review._id)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium"
          >
            <LuX size={16} />
            Reject
          </button>
        )}

        <button
          onClick={() => onReply?.(review)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-pink-50 text-pink-600 hover:bg-pink-100 text-sm font-medium"
        >
          <LuMessageCircle size={16} />
          Reply
        </button>

        <button
          onClick={() => onDelete?.(review._id)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 text-sm font-medium"
        >
          <LuTrash2 size={16} />
          Delete
        </button>

      </div>
    </div>
  );
};

export default ReviewCard;
