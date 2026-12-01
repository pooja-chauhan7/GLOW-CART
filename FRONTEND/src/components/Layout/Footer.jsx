
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BsInstagram } from "react-icons/bs";
import { MdOutlineFacebook } from "react-icons/md";
import { FaYoutube } from "react-icons/fa";

const API_URL = `${import.meta.env.VITE_API_URL}/api/policies`;

function Footer() {
  const [policies, setPolicies] = useState([]);

  const socialLinks = [
    {
      name: "Instagram",
      url: "https://www.instagram.com/",
      Icon: BsInstagram,
    },
    {
      name: "Facebook",
      url: "https://www.facebook.com/",
      Icon: MdOutlineFacebook,
    },
    {
      name: "YouTube",
      url: "https://www.youtube.com/",
      Icon: FaYoutube,
    },
  ];

  const linkClass =
    "text-gray-600 transition duration-200 hover:translate-x-1 hover:text-pink-600";

  useEffect(() => {
    const fetchPolicies = async () => {
      try {
        const res = await fetch(API_URL);
        const data = await res.json();

        if (res.ok && data.success) {
          setPolicies(data.policies || []);
        }
      } catch (error) {
        console.error("Footer policies error:", error);
      }
    };

    fetchPolicies();
  }, []);

  return (
    <footer className="w-full border-t border-pink-100 bg-[#fff7fa] text-gray-800">

      <div className="border-b border-pink-100 bg-gradient-to-r from-pink-100 via-pink-50 to-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-9 text-center md:flex-row md:text-left">
          <div>
            <p className="text-2xl font-bold text-pink-700">
              GLOW CART ✨
            </p>
            <p className="mt-1 text-sm text-gray-600">
              Your beauty, your glow. Discover products made for you.
            </p>
          </div>

          <Link
            to="/featured-products"
            className="rounded-full bg-pink-600 px-7 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-pink-700 hover:shadow-lg"
          >
            Explore Beauty Products →
          </Link>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">

        <div>
          <h3 className="mb-4 text-lg font-bold text-pink-700">
            GLOW CART
          </h3>

          <p className="max-w-xs text-sm leading-7 text-gray-600">
            Your beauty destination for skincare, makeup and everyday
            beauty essentials. Find your favourites and glow every day.
          </p>

          <div className="mt-5 flex gap-3">
            {socialLinks.map(({ name, url, Icon }) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name}
                title={name}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-pink-200 bg-white text-pink-600 transition hover:-translate-y-1 hover:bg-pink-600 hover:text-white"
              >
                <Icon size={19} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-5 font-bold text-gray-900">
            SHOP
          </h3>

          <div className="flex flex-col gap-3 text-sm">
            <Link to="/" className={linkClass}>Home</Link>
            <Link to="/categories" className={linkClass}>Categories</Link>
            <Link to="/deals" className={linkClass}>Today's Deals</Link>
            <Link to="/featured-products" className={linkClass}>All Products</Link>
            <Link to="/wishlist" className={linkClass}>Wishlist</Link>
          </div>
        </div>

        <div>
          <h3 className="mb-5 font-bold text-gray-900">
            CUSTOMER SERVICE
          </h3>

          <div className="flex flex-col gap-3 text-sm">
            <Link to="/contact" className={linkClass}>Contact Us</Link>
            <Link to="/faq" className={linkClass}>FAQs</Link>
            <Link to="/my-orders" className={linkClass}>My Orders</Link>
            <Link to="/profile" className={linkClass}>My Account</Link>
          </div>
        </div>

        <div>
          <h3 className="mb-5 font-bold text-gray-900">
            POLICIES
          </h3>

          <div className="flex flex-col gap-3 text-sm">
            {policies.map((policy) => (
              <Link
                key={policy._id}
                to={`/policy/${policy.slug}`}
                className={linkClass}
              >
                {policy.title}
              </Link>
            ))}

            {policies.length === 0 && (
              <p className="text-sm text-gray-500">
                No policies available.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-pink-100 bg-white px-5 py-5">
        <p className="text-center text-xs text-gray-500 sm:text-sm">
          © {new Date().getFullYear()} GLOW CART. All rights reserved.
          Made with <span className="text-pink-600">♥</span> for your beauty.
        </p>
      </div>

    </footer>
  );
}

export default Footer;
