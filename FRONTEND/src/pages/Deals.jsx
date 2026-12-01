
import { useLocation, Link } from "react-router-dom";
import {
  LuArrowRight,
  LuSparkles,
  LuHeart,
  LuGift,
  LuShoppingBag,
  LuTag,
  LuTruck,
  LuShieldCheck,
  LuStar,
  LuBadgePercent,
  LuChevronRight,
  LuFlower2,
} from "react-icons/lu";

import BackToHome from "../components/Layout/BackToHome.jsx";
import TodaysDeals from "../components/Home/TodaysDeals";

const dealCategories = [
  {
    icon: "💄",
    title: "Makeup Essentials",
    description:
      "From everyday lip shades to statement looks, discover makeup favourites for every mood.",
    label: "FIND YOUR LOOK",
    bg: "from-[#fff0f5] to-[#ffdce9]",
  },
  {
    icon: "🧴",
    title: "Skincare Favourites",
    description:
      "Give your skin the care it deserves with cleansers, serums and moisturising essentials.",
    label: "LOVE YOUR SKIN",
    bg: "from-[#fff5f8] to-[#fbdde8]",
  },
  {
    icon: "✨",
    title: "Hair & Self Care",
    description:
      "Make everyday self-care special with products that complete your beauty routine.",
    label: "YOUR SELF-CARE EDIT",
    bg: "from-[#fff1f6] to-[#ffe1eb]",
  },
];

const shoppingBenefits = [
  {
    icon: <LuTag size={24} />,
    title: "Great Value",
    description: "Discover attractive prices on selected products.",
  },
  {
    icon: <LuShoppingBag size={24} />,
    title: "Beauty for Everyone",
    description: "Explore makeup, skincare and everyday essentials.",
  },
  {
    icon: <LuShieldCheck size={24} />,
    title: "Shop with Confidence",
    description: "A convenient shopping experience at Glow Cart.",
  },
];

function Deals() {
  const location = useLocation();

  return (
    <main className="min-h-screen overflow-hidden bg-white text-gray-900">
      {location.pathname === "/deals" && <BackToHome />}

      {/* ANNOUNCEMENT */}
      <div className="bg-[#e80071] px-4 py-2.5 text-center text-[10px] font-bold tracking-[1.5px] text-white sm:text-xs">
        <span className="inline-flex flex-wrap items-center justify-center gap-2">
          <LuSparkles size={14} />
          YOUR BEAUTY FAVOURITES, NOW MORE EXCITING
          <span className="hidden sm:inline">|</span>
          <Link
            to="/featured-products"
            className="underline underline-offset-4 hover:text-pink-100"
          >
            SHOP NOW
          </Link>
        </span>
      </div>

      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#fff8fa] via-[#ffeaf1] to-[#ffdce8] px-4 py-16 sm:px-8 md:py-24">
        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-white/70 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-pink-300/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-[1.15fr_0.85fr]">
          <div className="text-center md:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white/80 px-5 py-2 text-[10px] font-bold tracking-[2px] text-pink-700 shadow-sm sm:text-xs">
              <LuSparkles size={15} />
              THE GLOW CART BEAUTY SALE
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-[1.12] tracking-tight text-[#321722] sm:text-5xl md:text-6xl">
              Your Beauty
              <span className="block text-[#e80071]">
                Favourites, for Less.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-600 sm:text-base md:mx-0">
              Good beauty days just got better. Explore selected makeup,
              skincare and self-care favourites, discover exciting prices
              and find something new to love.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link
                to="/featured-products"
                className="inline-flex items-center gap-2 rounded-full bg-[#e80071] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-pink-200 transition hover:-translate-y-1 hover:bg-[#c90060]"
              >
                Shop Beauty Deals
                <LuArrowRight size={18} />
              </Link>

              <Link
                to="/categories"
                className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white px-7 py-3.5 text-sm font-bold text-pink-700 transition hover:border-pink-400 hover:bg-pink-50"
              >
                Explore Categories
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap justify-center gap-x-6 gap-y-3 text-xs font-semibold text-gray-600 md:justify-start">
              <span className="flex items-center gap-2">
                <LuHeart size={16} className="text-pink-600" />
                Beauty Favourites
              </span>
              <span className="flex items-center gap-2">
                <LuGift size={16} className="text-pink-600" />
                Special Offers
              </span>
              <span className="flex items-center gap-2">
                <LuBadgePercent size={16} className="text-pink-600" />
                Selected Savings
              </span>
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative mx-auto flex min-h-[290px] w-full max-w-[470px] items-center justify-center">
            <div className="absolute h-64 w-64 rounded-full border border-white bg-white/40 sm:h-80 sm:w-80" />
            <div className="absolute h-52 w-52 rounded-full bg-white/60 blur-2xl sm:h-64 sm:w-64" />

            <div className="relative flex items-center gap-3 sm:gap-5">
              <div className="-rotate-12 rounded-[25px] border border-white bg-white p-5 text-5xl shadow-xl sm:text-6xl">
                💄
              </div>
              <div className="z-10 -translate-y-6 rounded-[25px] border border-white bg-white p-6 text-6xl shadow-2xl sm:text-7xl">
                🧴
              </div>
              <div className="translate-y-5 rotate-12 rounded-[25px] border border-white bg-white p-5 text-5xl shadow-xl sm:text-6xl">
                🌸
              </div>
            </div>

            <div className="absolute right-2 top-3 rounded-2xl border border-pink-100 bg-white px-4 py-3 shadow-lg sm:right-0">
              <p className="text-[9px] font-bold tracking-[2px] text-pink-600">
                GLOW CART
              </p>
              <p className="mt-1 text-xs font-bold text-gray-800">
                Your beauty edit
              </p>
            </div>

            <div className="absolute bottom-2 left-2 rounded-2xl border border-pink-100 bg-white px-4 py-3 shadow-lg sm:left-0">
              <p className="text-xs font-bold text-gray-800">
                Shop. Save. Glow.
              </p>
              <p className="mt-1 text-[10px] text-gray-500">
                A little treat for you
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-b border-pink-100 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 px-4 sm:grid-cols-3 sm:px-8">
          <div className="flex items-center justify-center gap-3 border-b border-pink-100 py-5 sm:border-b-0 sm:border-r">
            <LuTruck size={23} className="text-pink-600" />
            <div>
              <p className="text-sm font-bold">Easy Delivery</p>
              <p className="mt-1 text-xs text-gray-500">
                Delivered to your doorstep
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 border-b border-pink-100 py-5 sm:border-b-0 sm:border-r">
            <LuShieldCheck size={23} className="text-pink-600" />
            <div>
              <p className="text-sm font-bold">Quality Beauty</p>
              <p className="mt-1 text-xs text-gray-500">
                Shop your favourites confidently
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 py-5">
            <LuHeart size={23} className="text-pink-600" />
            <div>
              <p className="text-sm font-bold">Made for Your Glow</p>
              <p className="mt-1 text-xs text-gray-500">
                Beauty for everyday moments
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="px-4 py-14 sm:px-8 md:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[3px] text-[#e80071] sm:text-xs">
            A little more beauty, a little less price
          </p>

          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Good Deals. Great Beauty. All Yours.
          </h2>

          <p className="mt-4 text-sm leading-7 text-gray-500 sm:text-base">
            Your beauty wishlist deserves a little love. Browse selected
            products, discover new favourites and enjoy a more rewarding
            beauty shopping experience with Glow Cart.
          </p>
        </div>
      </section>

      {/* DEAL CATEGORY CARDS */}
      <section className="bg-[#fff7fa] px-4 py-14 sm:px-8 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[3px] text-[#e80071] sm:text-xs">
              Your beauty, your way
            </p>

            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              Explore Beauty Collections
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              Find the products that make your everyday routine special.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {dealCategories.map((deal) => (
              <article
                key={deal.title}
                className="group overflow-hidden rounded-[24px] border border-pink-100 bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-pink-100"
              >
                <div
                  className={`relative flex h-48 items-center justify-center bg-gradient-to-br ${deal.bg}`}
                >
                  <div className="absolute h-32 w-32 rounded-full bg-white/50 blur-xl" />
                  <span className="relative text-7xl transition duration-300 group-hover:scale-110">
                    {deal.icon}
                  </span>

                  <span className="absolute left-5 top-5 rounded-full border border-white bg-white/80 px-3 py-1.5 text-[9px] font-bold tracking-wider text-pink-700">
                    {deal.label}
                  </span>
                </div>

                <div className="p-6">
                  <h3 className="text-lg font-extrabold text-gray-900">
                    {deal.title}
                  </h3>

                  <p className="mt-3 min-h-[66px] text-sm leading-6 text-gray-500">
                    {deal.description}
                  </p>

                  <Link
                    to="/featured-products"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#e80071] transition group-hover:gap-3"
                  >
                    Explore Collection
                    <LuArrowRight size={17} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* REAL PRODUCT DEALS */}
      <section className="px-4 py-14 sm:px-8 md:py-20">
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[3px] text-[#e80071] sm:text-xs">
                Don't miss these
              </p>

              <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
                Today's Best Deals
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Discover selected beauty products and their current prices.
              </p>
            </div>

            <Link
              to="/featured-products"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#e80071] transition hover:text-pink-800 sm:text-sm"
            >
              VIEW ALL PRODUCTS
              <LuArrowRight size={16} />
            </Link>
          </div>

          <TodaysDeals />
        </div>
      </section>

      {/* PROMOTIONAL BANNER */}
      <section className="px-4 py-10 sm:px-8 md:py-14">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-gradient-to-r from-[#e80071] via-[#ed438d] to-[#f477a8] px-6 py-12 text-center shadow-xl shadow-pink-100 sm:px-12 md:py-16">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[25px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full border-[25px] border-white/10" />

          <div className="relative">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/20 text-white">
              <LuGift size={29} />
            </div>

            <p className="mt-5 text-[10px] font-bold uppercase tracking-[3px] text-pink-100 sm:text-xs">
              A little something for your wishlist
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
              Make Room for More Glow!
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/90 sm:text-base">
              Your next beauty favourite might be just a click away.
              Explore the collection and find something you'll love.
            </p>

            <Link
              to="/featured-products"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-bold text-[#e80071] shadow-md transition hover:-translate-y-1 hover:bg-pink-50"
            >
              Discover Your Favourites
              <LuArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* WHY SHOP WITH GLOW CART */}
      <section className="bg-[#fff7fa] px-4 py-14 sm:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[3px] text-[#e80071] sm:text-xs">
              The Glow Cart experience
            </p>

            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              A Better Way to Shop Beauty
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              Everything you need for a lovely beauty shopping experience.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {shoppingBenefits.map((benefit) => (
              <div
                key={benefit.title}
                className="rounded-2xl border border-pink-100 bg-white p-7 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff0f5] text-[#e80071]">
                  {benefit.icon}
                </div>

                <h3 className="mt-5 font-bold text-gray-900">
                  {benefit.title}
                </h3>

                <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-gray-500">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-4 py-14 sm:px-8 md:py-16">
        <div className="mx-auto max-w-5xl rounded-[28px] border border-pink-100 bg-gradient-to-r from-[#fff0f5] to-[#ffe3ed] px-6 py-12 text-center sm:px-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#e80071] shadow-sm">
            <LuFlower2 size={24} />
          </div>

          <p className="mt-5 text-[10px] font-bold uppercase tracking-[3px] text-[#e80071] sm:text-xs">
            Your next favourite is waiting
          </p>

          <h2 className="mt-3 text-2xl font-extrabold text-[#321722] sm:text-4xl">
            Ready to Find Your Glow?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-600">
            Explore the Glow Cart collection, discover your favourites
            and make every beauty moment count.
          </p>

          <Link
            to="/categories"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#e80071] px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-pink-200 transition hover:-translate-y-1 hover:bg-[#c90060]"
          >
            Start Shopping
            <LuArrowRight size={18} />
          </Link>

          <Link
            to="/"
            className="mt-5 flex items-center justify-center gap-1 text-xs font-semibold text-pink-700 hover:text-pink-900"
          >
            Back to Home
            <LuChevronRight size={14} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Deals;
