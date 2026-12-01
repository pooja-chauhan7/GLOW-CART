import { useState, useEffect } from "react";
import { FaLongArrowAltUp } from "react-icons/fa";

function BackToTop() {
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowButton(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!showButton) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Back to top"
      className="fixed bottom-6 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-pink-600 text-white shadow-lg shadow-pink-300/40 transition duration-300 hover:-translate-y-1 hover:bg-pink-700 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-pink-200 sm:bottom-8 sm:right-8"
    >
      <FaLongArrowAltUp size={23} strokeWidth={2.5} />
    </button>
  );
}

export default BackToTop;