
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const API_URL = `${import.meta.env.VITE_API_URL}/api/policies`;

function PolicyPage() {
  const { slug } = useParams();

  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPolicy = async () => {
      setLoading(true);
      setError("");
      setPolicy(null);

      try {
        const res = await fetch(API_URL);
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || "Unable to load policy");
        }

        const policies = data.policies || [];
        const foundPolicy = policies.find(
          (item) => item.slug === slug
        );

        if (!foundPolicy) {
          setError("This policy is not available yet.");
        } else {
          setPolicy(foundPolicy);
        }
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchPolicy();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-pink-600 font-semibold">Loading policy...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <p className="text-red-500 font-medium">{error}</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#fff7fa] px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="rounded-3xl bg-gradient-to-r from-pink-600 to-rose-400 p-10 text-center text-white">
          <h1 className="text-3xl md:text-4xl font-bold">
            {policy.title}
          </h1>
          <p className="mt-3 text-sm text-pink-50">
            Glow Cart
          </p>
        </div>

        <div className="mt-8 rounded-3xl bg-white p-6 md:p-10 shadow-sm">
          <div className="whitespace-pre-wrap break-words leading-8 text-gray-700">
            {policy.content}
          </div>
        </div>
      </div>
    </main>
  );
}

export default PolicyPage;
