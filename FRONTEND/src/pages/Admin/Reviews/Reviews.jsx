
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  LuMessageSquare,
  LuSearch,
  LuRefreshCw,
} from "react-icons/lu";

import ReviewStats from "./ReviewStats";
import ReviewCard from "./ReviewCard";
import ReviewReplyModal from "./ReviewReplyModal";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({});
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedReview, setSelectedReview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [replyLoading, setReplyLoading] = useState(false);

  const token = localStorage.getItem("token");

  
const fetchReviews = async () => {
  try {
    setLoading(true);

    const response = await fetch(`${API_URL}/reviews/admin/all`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch reviews");
    }

    setReviews(data.reviews || []);

    // Backend sends stats directly, not inside data.stats
    setStats({
      totalReviews: data.totalReviews || 0,
      approved: data.approved || 0,
      pending: data.pending || 0,
      rejected: data.rejected || 0,
      averageRating: data.averageRating || 0,
    });

  } catch (error) {
    console.error("Fetch reviews error:", error);
    toast.error(error.message || "Unable to load reviews");
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchReviews();
  }, []);


const updateStatus = async (reviewId, status) => {
  try {
    const response = await fetch(
      `${API_URL}/reviews/admin/${reviewId}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Status update failed");
    }

    // Immediately update UI
    setReviews((prev) =>
      prev.map((review) =>
        review._id === reviewId
          ? { ...review, ...data.review }
          : review
      )
    );

    toast.success(data.message || `Review ${status} successfully`);

    // Refresh latest stats and reviews
    await fetchReviews();

  } catch (error) {
    console.error("Status update error:", error);
    toast.error(error.message || "Unable to update review");
  }
};



  const handleDelete = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/reviews/admin/${reviewId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      toast.success("Review deleted successfully");
      fetchReviews();
    } catch (error) {
      toast.error(error.message || "Unable to delete review");
    }
  };

  const handleReply = async (reviewId, reply) => {
    try {
      setReplyLoading(true);

      const response = await fetch(
        `${API_URL}/reviews/admin/${reviewId}/reply`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ adminReply: reply }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Reply could not be saved");
      }

      toast.success("Reply saved successfully");
      setSelectedReview(null);
      fetchReviews();
    } catch (error) {
      toast.error(error.message || "Unable to save reply");
    } finally {
      setReplyLoading(false);
    }
  };

const filteredReviews = reviews.filter((review) => {
  const reviewStatus =
    review.status ||
    (review.isApproved ? "approved" : "pending");

  const matchesStatus =
    filter === "all" || reviewStatus === filter;

  const searchText = search.toLowerCase();

  const matchesSearch =
    (review.user?.name || "").toLowerCase().includes(searchText) ||
    (review.user?.email || "").toLowerCase().includes(searchText) ||
    (review.product?.name || "").toLowerCase().includes(searchText) ||
    (review.comment || "").toLowerCase().includes(searchText);

  return matchesStatus && matchesSearch;
});
 

  const filterOptions = [
    { label: "All Reviews", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
  ];

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-800">
            <LuMessageSquare className="text-pink-600" />
            Product Reviews
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage customer reviews and feedback
          </p>
        </div>

        <button
          onClick={fetchReviews}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <LuRefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* STATS */}
      <ReviewStats stats={stats} />

      {/* FILTERS */}
      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex flex-wrap gap-2">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  filter === option.value
                    ? "bg-pink-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-pink-50 hover:text-pink-600"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:max-w-xs">
            <LuSearch
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer or product..."
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-pink-400"
            />
          </div>

        </div>
      </div>

      {/* REVIEW LIST */}
      {loading && reviews.length === 0 ? (
        <div className="rounded-2xl bg-white py-16 text-center text-gray-500">
          Loading reviews...
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white py-16 text-center">
          <LuMessageSquare
            size={42}
            className="mx-auto text-gray-300"
          />

          <h3 className="mt-4 font-semibold text-gray-700">
            No reviews found
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Try changing the filter or search.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredReviews.map((review) => (
            <ReviewCard
              key={review._id}
              review={review}
              onApprove={(id) => updateStatus(id, "approved")}
              onReject={(id) => updateStatus(id, "rejected")}
              onReply={setSelectedReview}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* REPLY MODAL */}
      {selectedReview && (
        <ReviewReplyModal
          review={selectedReview}
          onClose={() => setSelectedReview(null)}
          onSubmit={handleReply}
          loading={replyLoading}
        />
      )}

    </div>
  );
}

export default Reviews;
