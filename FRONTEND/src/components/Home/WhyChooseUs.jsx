
import BackToHome from "../Layout/BackToHome.jsx";
import { Link, useLocation } from "react-router-dom";
import { FiTruck } from "react-icons/fi";
import { GoShieldCheck } from "react-icons/go";
import { FaRegHeart } from "react-icons/fa6";
import { BsGem } from "react-icons/bs";
import { IoIosSearch } from "react-icons/io";
import {
  LuArrowRight,
  LuShoppingCart,
  LuSparkles,
  LuCircleCheck,
  LuStar,
} from "react-icons/lu";

function WhyChooseUs() {
  const location = useLocation();

  const features = [
    {
      icon: FiTruck,
      title: "Fast Delivery",
      description:
        "Discover your favourite beauty essentials and enjoy a convenient delivery experience.",
    },
    {
      icon: BsGem,
      title: "Quality Selection",
      description:
        "Explore carefully selected makeup, skincare, haircare and fragrance favourites.",
    },
    {
      icon: GoShieldCheck,
      title: "Secure Shopping",
      description:
        "Enjoy a simple and reliable shopping experience designed with your convenience in mind.",
    },
    {
      icon: FaRegHeart,
      title: "Made for You",
      description:
        "Find beauty essentials that complement your personal style and everyday routine.",
    },
  ];

  const categories = [
    {
      icon: "💄",
      title: "Makeup",
      description: "Add colour and confidence to your everyday look.",
    },
    {
      icon: "🧴",
      title: "Skincare",
      description: "Discover essentials for your skincare routine.",
    },
    {
      icon: "✨",
      title: "Haircare",
      description: "Explore products for your haircare routine.",
    },
    {
      icon: "🌸",
      title: "Fragrance",
      description: "Find scents that express your personality.",
    },
  ];

  const steps = [
    {
      icon: IoIosSearch,
      title: "Discover",
      description: "Explore beauty essentials across your favourite categories.",
    },
    {
      icon: LuShoppingCart,
      title: "Choose",
      description: "Find your favourites and add products to your cart.",
    },
    {
      icon: LuSparkles,
      title: "Glow",
      description: "Make your everyday beauty routine feel special.",
    },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-white">
      {location.pathname === "/why-choose-us" && <BackToHome />}

      <section className="relative overflow-hidden bg-gradient-to-br from-[#fff0f5] via-[#fff8fb] to-[#f5eaff] px-4 py-16 sm:px-8 sm:py-20 lg:py-24">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-pink-200/30 blur-3xl" />
        <div className="absolute -bottom-20 -left-12 h-60 w-60 rounded-full bg-purple-200/30 blur-3xl" />

        <div className="relative mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white/80 px-4 py-2 text-[10px] font-bold tracking-[2px] text-pink-700 sm:text-xs">
            <LuSparkles size={15} />
            THE GLOW CART EXPERIENCE
          </span>

          <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
            Beauty Shopping,
            <span className="mt-2 block text-pink-600">
              Made Better for You.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base sm:leading-8">
            Your one-stop destination for makeup, skincare, haircare and
            fragrances. Discover your favourites and make every beauty
            moment feel special with GLOW CART.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/categories"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-pink-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-pink-200/60 transition hover:-translate-y-1 hover:bg-pink-700"
            >
              Explore Categories <LuArrowRight size={17} />
            </Link>

            <Link
              to="/featured-products"
              className="inline-flex items-center justify-center rounded-full border border-pink-200 bg-white px-7 py-3.5 text-sm font-semibold text-pink-700 transition hover:border-pink-500 hover:bg-pink-50"
            >
              View Featured Products
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium text-gray-600 sm:text-sm">
            {[
              "Beauty Essentials",
              "Easy Browsing",
              "Your Beauty, Your Choice",
            ].map((item) => (
              <span key={item} className="flex items-center gap-2">
                <LuCircleCheck size={16} className="text-pink-600" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-bold uppercase tracking-[3px] text-pink-600">
            A little about us
          </p>

          <h2 className="mt-3 text-2xl font-bold text-gray-900 sm:text-4xl">
            Your Beauty Journey Starts Here
          </h2>

          <p className="mt-5 text-sm leading-7 text-gray-600 sm:text-base sm:leading-8">
            At GLOW CART, we believe beauty shopping should be simple,
            enjoyable and all about you. Our goal is to bring your favourite
            beauty categories together so you can explore products that suit
            your preferences and everyday routine.
          </p>

          <p className="mt-4 text-sm leading-7 text-gray-600 sm:text-base sm:leading-8">
            From daily skincare essentials to makeup for special occasions,
            discover a collection that inspires you to express your own style
            and glow with confidence.
          </p>
        </div>
      </section>

      <section className="bg-[#fff8fb] px-4 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
            <p className="text-xs font-bold uppercase tracking-[3px] text-pink-600">
              Why GLOW CART
            </p>

            <h2 className="mt-3 text-2xl font-bold text-gray-900 sm:text-4xl">
              What Makes Us Special?
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-500 sm:text-base">
              Thoughtfully designed for a more enjoyable beauty shopping
              experience.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="group rounded-2xl border border-pink-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-pink-300 hover:shadow-xl hover:shadow-pink-100/60 sm:p-7"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-50 text-pink-600 transition group-hover:bg-pink-600 group-hover:text-white">
                    <Icon size={27} />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-gray-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-500">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[3px] text-pink-600">
              Explore your favourites
            </p>

            <h2 className="mt-3 text-2xl font-bold text-gray-900 sm:text-4xl">
              All Your Beauty Essentials in One Place
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-500 sm:text-base">
              Explore categories for your everyday beauty needs.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                to="/categories"
                key={category.title}
                className="group rounded-2xl border border-pink-100 bg-gradient-to-br from-[#fff2f7] to-white p-5 text-center transition duration-300 hover:-translate-y-1 hover:border-pink-300 hover:shadow-lg hover:shadow-pink-100/70 sm:p-7"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-sm transition group-hover:scale-110 sm:h-20 sm:w-20 sm:text-4xl">
                  {category.icon}
                </div>

                <h3 className="mt-4 text-base font-bold text-gray-900 transition group-hover:text-pink-600 sm:text-lg">
                  {category.title}
                </h3>

                <p className="mt-2 text-xs leading-6 text-gray-500 sm:text-sm">
                  {category.description}
                </p>

                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-pink-600">
                  Explore <LuArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-br from-[#fff4f8] to-[#f8efff] px-4 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[3px] text-pink-600">
              Shopping made simple
            </p>

            <h2 className="mt-3 text-2xl font-bold text-gray-900 sm:text-4xl">
              Discover. Choose. Glow.
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-600 sm:text-base">
              A simple way to explore and find your beauty favourites.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={step.title} className="relative text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-pink-600 shadow-md shadow-pink-100">
                    <Icon size={28} />
                  </div>

                  <span className="mt-5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-pink-600 text-xs font-bold text-white">
                    {index + 1}
                  </span>

                  <h3 className="mt-3 text-lg font-bold text-gray-900">
                    {step.title}
                  </h3>

                  <p className="mx-auto mt-2 max-w-xs text-sm leading-7 text-gray-500">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pink-50 text-pink-600">
            <LuStar size={27} />
          </div>

          <h2 className="mt-5 text-2xl font-bold text-gray-900 sm:text-4xl">
            Your Beauty, Your Choice
          </h2>

          <p className="mt-5 text-sm leading-7 text-gray-600 sm:text-base sm:leading-8">
            Whether you are refreshing your everyday routine, preparing for a
            special occasion or discovering something new, GLOW CART is here
            to make your beauty exploration easier and more enjoyable.
          </p>
        </div>
      </section>

      <section className="bg-gradient-to-r from-pink-600 via-[#e91e63] to-[#c2185b] px-4 py-14 text-center sm:px-8 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <LuSparkles size={30} className="mx-auto text-pink-100" />

          <h2 className="mt-4 text-2xl font-extrabold text-white sm:text-4xl">
            Ready to Find Your Glow?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-pink-50 sm:text-base">
            Explore your favourite beauty categories and discover something
            special for your routine.
          </p>

          <Link
            to="/categories"
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-pink-700 shadow-lg transition hover:-translate-y-1 hover:bg-pink-50"
          >
            Start Shopping <LuArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default WhyChooseUs;
