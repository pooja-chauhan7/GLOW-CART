
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FiTruck } from "react-icons/fi";
import { FaRegHeart } from "react-icons/fa6";
import {
  LuSearch,
  LuShoppingBag,
  LuUserRound,
  LuMenu,
  LuX,
  LuLayoutDashboard,
  LuChevronDown,
  LuCircleHelp,
  LuPackage,
  LuTag,
  LuArrowRight,
} from "react-icons/lu";
import { getCart } from "../../pages/services/cart";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

function readUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function Navbar({ onSignIn }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [user, setUser] = useState(readUser());
  const [logo, setLogo] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [categories, setCategories] = useState([]);
  const [categorySelected, setCategorySelected] = useState(false);

  const isAdmin = user?.role?.toLowerCase() === "admin";
  const isLoggedIn = !!user && !!localStorage.getItem("token");

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Deals", path: "/deals" },
    { name: "Why Choose Us", path: "/why-choose-us" },
    { name: "Featured Products", path: "/featured-products" },
    { name: "Contact", path: "/contact" },
  ];

  // CART COUNT
  const updateCartCount = () => {
    try {
      const cart = getCart();

      const count = Array.isArray(cart)
        ? cart.reduce(
            (total, item) => total + Number(item.quantity || 1),
            0
          )
        : 0;

      setCartCount(count);
    } catch (error) {
      console.error("Cart count error:", error);
      setCartCount(0);
    }
  };

  // FETCH LOGO
  useEffect(() => {
    let active = true;

    const fetchLogo = async () => {
      try {
        const response = await fetch(`${API_URL}/upload`);
        if (!response.ok) return;

        const data = await response.json();

        const uploads = Array.isArray(data)
          ? data
          : data.images || data.files || data.data || [];

        const logoImage = uploads.find((item) =>
          String(item.public_id || item.id || item.filename || "")
            .toLowerCase()
            .includes("logo")
        );

        const logoUrl =
          logoImage?.secure_url ||
          logoImage?.url ||
          logoImage?.image ||
          "";

        if (active && logoUrl) {
          setLogo(logoUrl);
        }
      } catch (error) {
        console.error("Logo loading error:", error);
      }
    };

    fetchLogo();

    return () => {
      active = false;
    };
  }, []);

  // FETCH CATEGORIES
  useEffect(() => {
    let active = true;

    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/categories`);

        if (!response.ok) {
          throw new Error("Unable to load categories");
        }

        const data = await response.json();

        const categoryList = Array.isArray(data)
          ? data
          : Array.isArray(data.categories)
            ? data.categories
            : [];

        if (active) {
          setCategories(
            categoryList.filter(
              (category) =>
                category &&
                category.name &&
                category.isActive !== false
            )
          );
        }
      } catch (error) {
        console.error("Category loading error:", error);
      }
    };

    fetchCategories();

    return () => {
      active = false;
    };
  }, []);

  // USER AND CART EVENTS
  useEffect(() => {
    const refreshUser = () => setUser(readUser());
    const refreshCart = () => updateCartCount();

    refreshUser();
    refreshCart();

    window.addEventListener("userLogin", refreshUser);
    window.addEventListener("userLogout", refreshUser);
    window.addEventListener("storage", refreshUser);
    window.addEventListener("cartUpdated", refreshCart);
    window.addEventListener("openAuthPopup", onSignIn);

    return () => {
      window.removeEventListener("userLogin", refreshUser);
      window.removeEventListener("userLogout", refreshUser);
      window.removeEventListener("storage", refreshUser);
      window.removeEventListener("cartUpdated", refreshCart);
      window.removeEventListener("openAuthPopup", onSignIn);
    };
  }, [onSignIn]);

  // CLOSE MOBILE MENUS ON ROUTE CHANGE
  useEffect(() => {
    setMenuOpen(false);
    setCategoryMenuOpen(false);
  }, [location.pathname, location.search]);

  // SEARCH
  const handleSearch = (event) => {
    event.preventDefault();

    const query = searchQuery.trim();
    if (!query) return;

    navigate(
      `/featured-products?search=${encodeURIComponent(query)}`
    );

    setSearchQuery("");
    setMenuOpen(false);
  };

  // HEADER ACTION STYLE
  const actionClass =
    "group flex min-w-[48px] flex-col items-center justify-center gap-1.5 text-[#4b5563] transition duration-200 hover:text-[#db2777]";

  const iconClass =
    "transition duration-200 group-hover:-translate-y-0.5";

  // CART LINK
  const cartLink = (
    <Link
      to="/cart"
      className={actionClass}
      aria-label="Shopping bag"
    >
      <span className="relative">
        <LuShoppingBag
          className={iconClass}
          size={22}
          strokeWidth={1.7}
        />

        {cartCount > 0 && (
          <span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#db2777] px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {cartCount > 99 ? "99+" : cartCount}
          </span>
        )}
      </span>

      <span className="text-[10px] font-semibold tracking-wide">
        Bag
      </span>
    </Link>
  );

  // WISHLIST LINK
  const wishlistLink = (
    <Link
      to="/wishlist"
      className={actionClass}
      aria-label="Wishlist"
    >
      <FaRegHeart
        className={iconClass}
        size={20}
      />

      <span className="text-[10px] font-semibold tracking-wide">
        Wishlist
      </span>
    </Link>
  );

  // ACCOUNT LINK
  const accountLink = isLoggedIn ? (
    <Link to="/profile" className={actionClass}>
      <LuUserRound
        className={iconClass}
        size={22}
      />

      <span className="max-w-[75px] truncate text-[10px] font-semibold tracking-wide">
        {user?.name?.split(" ")[0] || "Account"}
      </span>
    </Link>
  ) : (
    <button
      type="button"
      onClick={() => {
        if (onSignIn) onSignIn();
        else navigate("/login");
      }}
      className={actionClass}
    >
      <LuUserRound
        className={iconClass}
        size={22}
      />

      <span className="text-[10px] font-semibold tracking-wide">
        Sign In
      </span>
    </button>
  );

  // CATEGORY LINK
  const categoryLink = (category) => (
    <Link
      key={category._id || category.name}
      to={`/featured-products?category=${encodeURIComponent(category.name)}`}
      onClick={() => {
        setCategorySelected(true);
        setCategoryMenuOpen(false);
        setMenuOpen(false);
      }}
      className="group flex items-center justify-between rounded-xl px-4 py-3 text-[13px] font-medium text-gray-600 transition hover:bg-[#fff0f5] hover:text-[#db2777]"
    >
      {category.name}
      <LuArrowRight
        size={14}
        className="opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100"
      />
    </Link>
  );

  // NAV LINK STYLE
  const navLinkClass = (path) =>
    `relative whitespace-nowrap py-5 text-[12px] font-semibold tracking-wide transition after:absolute after:bottom-0 after:left-0 after:h-[2px] after:rounded-full after:bg-[#db2777] after:transition-all ${
      location.pathname === path
        ? "text-[#db2777] after:w-full"
        : "text-gray-600 after:w-0 hover:text-[#db2777] hover:after:w-full"
    }`;

  return (
    <header className="sticky top-0 z-50 w-full bg-white">

      {/* PROMOTIONAL STRIP */}
      <div className="hidden border-b border-white/10 bg-[#db2777] text-white sm:block">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-6 py-2.5 lg:px-10">

          <div className="flex items-center gap-2 text-[10px] font-medium tracking-wide text-white/90">
            <FiTruck size={14} />
            <span>Complimentary delivery on eligible orders</span>
          </div>

          <p className="hidden text-[10px] font-medium tracking-[2px] text-white/90 md:block">
            A LITTLE SOMETHING FOR YOUR EVERYDAY GLOW
          </p>

          <div className="flex items-center gap-5 text-[10px] font-medium tracking-wide text-white/90">
            <Link
              to="/faq"
              className="transition hover:text-pink-100"
            >
              Help & Support
            </Link>

            {!isAdmin && (
              <Link
                to="/my-orders"
                className="transition hover:text-pink-100"
              >
                My Orders
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* MAIN HEADER */}
      <div className="border-b border-[#fce7f3] bg-white">
        <div className="mx-auto grid max-w-[1500px] grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3.5 sm:px-6 lg:gap-10 lg:px-10 lg:py-4">

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            onClick={() => setMenuOpen((previous) => !previous)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#db2777] transition hover:bg-[#fff0f5] hover:text-pink-700 lg:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? (
              <LuX size={23} />
            ) : (
              <LuMenu size={23} />
            )}
          </button>

          {/* BRAND LOGO */}
          <Link
            to="/"
            className="flex min-w-0 items-center justify-center lg:justify-start"
          >
            {logo ? (
              <img
                src={logo}
                alt="Glow Cart"
                className="h-10 w-auto max-w-[125px] object-contain sm:h-12 sm:max-w-[170px]"
              />
            ) : (
              <div className="flex flex-col leading-none">
                <span className="whitespace-nowrap text-[21px] font-extrabold tracking-[2.5px] text-[#db2777] sm:text-[25px]">
                  GLOW CART
                </span>

                <span className="mt-1.5 text-center text-[7px] font-semibold tracking-[2.4px] text-gray-400 sm:text-[8px]">
                  YOUR BEAUTY DESTINATION
                </span>
              </div>
            )}
          </Link>

          {/* DESKTOP SEARCH */}
          <form
            onSubmit={handleSearch}
            className="mx-auto hidden h-11 w-full max-w-[590px] items-center rounded-full border border-[#fce7f3] bg-[#fff7fa] px-4 transition duration-200 focus-within:border-pink-300 focus-within:bg-white focus-within:shadow-[0_4px_20px_rgba(219,39,119,0.07)] lg:flex"
          >
            <LuSearch
              size={19}
              className="shrink-0 text-[#db2777]"
            />

            <input
              type="search"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              placeholder="Search products, brands and more..."
              className="h-full w-full bg-transparent px-3 text-[13px] text-gray-700 outline-none placeholder:text-gray-400"
            />

            <button
              type="submit"
              className="rounded-full bg-[#db2777] px-5 py-2 text-[11px] font-semibold tracking-wide text-white transition hover:bg-pink-700"
            >
              Search
            </button>
          </form>

          {/* HEADER ACTIONS */}
          <div className="flex items-center justify-end gap-3 sm:gap-5 lg:gap-7">
            {!isAdmin && (
              <div className="hidden sm:block">
                {wishlistLink}
              </div>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                className={`${actionClass} hidden sm:flex`}
              >
                <LuLayoutDashboard
                  size={21}
                  strokeWidth={1.7}
                />
                <span className="text-[10px] font-semibold tracking-wide">
                  Admin
                </span>
              </Link>
            )}

            <div className="hidden sm:block">
              {accountLink}
            </div>

            {cartLink}
          </div>
        </div>

        {/* MOBILE SEARCH */}
        <form
          onSubmit={handleSearch}
          className="mx-4 mb-3 flex h-10 items-center rounded-full border border-[#fce7f3] bg-[#fff7fa] px-4 transition focus-within:border-pink-300 lg:hidden"
        >
          <LuSearch
            size={17}
            className="shrink-0 text-[#db2777]"
          />

          <input
            type="search"
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(event.target.value)
            }
            placeholder="Search products and brands..."
            className="h-full w-full bg-transparent px-3 text-[12px] text-gray-700 outline-none placeholder:text-gray-400"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-gray-400"
              aria-label="Clear search"
            >
              <LuX size={17} />
            </button>
          )}
        </form>
      </div>

      {/* DESKTOP NAVIGATION */}
      <nav className="hidden border-b border-[#fce7f3] bg-white lg:block">
        <div className="mx-auto flex max-w-[1500px] items-center justify-center gap-8 px-5 xl:gap-11">

          {navLinks.slice(0, 2).map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={navLinkClass(link.path)}
            >
              {link.name}
            </Link>
          ))}

          {/* CATEGORY DROPDOWN */}
          <div
            className="relative"
            onMouseEnter={() => {
              if (!categorySelected) {
                setCategoryMenuOpen(true);
              }
            }}
            onMouseLeave={() => {
              setCategoryMenuOpen(false);
              setCategorySelected(false);
            }}
          >
            <Link
              to="/categories"
              className={`flex items-center gap-1.5 py-5 text-[12px] font-semibold tracking-wide transition hover:text-[#db2777] ${
                location.pathname === "/categories"
                  ? "text-[#db2777]"
                  : "text-gray-600"
              }`}
            >
              Categories

              <LuChevronDown
                size={14}
                className="transition duration-200 group-hover:rotate-180"
              />
            </Link>

            <div
              className={`absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 rounded-2xl border border-[#fce7f3] bg-white p-3 shadow-lg transition-all duration-200 ${
                categoryMenuOpen
                  ? "visible translate-y-0 opacity-100"
                  : "invisible pointer-events-none translate-y-2 opacity-0"
              }`}
            >
              <Link
                to="/categories"
                className="mb-2 flex items-center justify-between rounded-xl bg-[#fff0f5] px-4 py-3 text-[12px] font-bold text-[#db2777] transition hover:bg-pink-100"
              >
                Explore all categories
                <LuArrowRight size={15} />
              </Link>

              {categories.length > 0 ? (
                categories.map(categoryLink)
              ) : (
                <p className="px-4 py-3 text-xs text-gray-400">
                  No categories available
                </p>
              )}
            </div>
          </div>

          {navLinks.slice(2).map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={navLinkClass(link.path)}
            >
              {link.name}
            </Link>
          ))}
        </div>
      </nav>

      {/* MOBILE MENU */}
      {menuOpen && (
        <div className="absolute left-0 top-full z-50 max-h-[80vh] w-full overflow-y-auto border-t border-[#fce7f3] bg-white shadow-[0_20px_35px_rgba(219,39,119,0.10)] lg:hidden">
          <div className="space-y-1 p-4">

            <p className="px-4 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[2px] text-gray-400">
              Explore Glow Cart
            </p>

            <Link
              to="/"
              className="block rounded-xl px-4 py-3 text-[13px] font-semibold text-gray-700 transition hover:bg-[#fff0f5] hover:text-[#db2777]"
            >
              Home
            </Link>

            <Link
              to="/deals"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-semibold text-gray-700 transition hover:bg-[#fff0f5] hover:text-[#db2777]"
            >
              <LuTag size={17} />
              Deals
            </Link>

            {/* MOBILE CATEGORIES */}
            <div>
              <button
                type="button"
                onClick={() =>
                  setCategoryMenuOpen((previous) => !previous)
                }
                className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-[13px] font-semibold text-gray-700 transition hover:bg-[#fff0f5] hover:text-[#db2777]"
              >
                Categories

                <LuChevronDown
                  size={17}
                  className={`transition ${
                    categoryMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {categoryMenuOpen && (
                <div className="ml-4 border-l border-pink-200 py-1 pl-3">
                  <Link
                    to="/categories"
                    className="block rounded-xl px-4 py-2.5 text-[12px] font-semibold text-[#db2777]"
                  >
                    View All Categories
                  </Link>

                  {categories.map((category) => (
                    <Link
                      key={category._id || category.name}
                      to={`/featured-products?category=${encodeURIComponent(category.name)}`}
                      onClick={() => {
                        setCategoryMenuOpen(false);
                        setMenuOpen(false);
                      }}
                      className="group flex items-center justify-between rounded-xl px-4 py-3 text-[13px] font-medium text-gray-600 transition hover:bg-[#fff0f5] hover:text-[#db2777]"
                    >
                      {category.name}
                      <LuArrowRight
                        size={14}
                        className="opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100"
                      />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {navLinks.slice(2).map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="block rounded-xl px-4 py-3 text-[13px] font-semibold text-gray-700 transition hover:bg-[#fff0f5] hover:text-[#db2777]"
              >
                {link.name}
              </Link>
            ))}

            <div className="my-3 border-t border-[#fce7f3]" />

            {!isAdmin && (
              <Link
                to="/wishlist"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-medium text-gray-600 transition hover:bg-[#fff0f5] hover:text-[#db2777]"
              >
                <FaRegHeart size={17} />
                Wishlist
              </Link>
            )}

            <Link
              to="/cart"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-medium text-gray-600 transition hover:bg-[#fff0f5] hover:text-[#db2777]"
            >
              <LuShoppingBag size={18} />
              Shopping Bag ({cartCount})
            </Link>

            {isLoggedIn ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-medium text-gray-600 transition hover:bg-[#fff0f5] hover:text-[#db2777]"
                >
                  <LuUserRound size={18} />
                  My Profile
                </Link>

                {!isAdmin && (
                  <Link
                    to="/my-orders"
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-medium text-gray-600 transition hover:bg-[#fff0f5] hover:text-[#db2777]"
                  >
                    <LuPackage size={18} />
                    My Orders
                  </Link>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);

                  if (onSignIn) onSignIn();
                  else navigate("/login");
                }}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[13px] font-semibold text-[#db2777] transition hover:bg-[#fff0f5]"
              >
                <LuUserRound size={18} />
                Sign In / Register
              </button>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-semibold text-[#db2777] transition hover:bg-[#fff0f5]"
              >
                <LuLayoutDashboard size={18} />
                Admin Dashboard
              </Link>
            )}

            <Link
              to="/faq"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-medium text-gray-600 transition hover:bg-[#fff0f5] hover:text-[#db2777]"
            >
              <LuCircleHelp size={18} />
              Help & FAQ
            </Link>

            <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#fce7f3] bg-[#fff7fa] p-3 text-[11px] font-medium text-gray-600">
              <FiTruck size={17} />
              Complimentary delivery on eligible orders
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
