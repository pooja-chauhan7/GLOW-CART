
import { Link } from "react-router-dom";
import {
  LuArrowRight,
  LuArrowUpRight,
  LuTruck,
  LuShieldCheck,
  LuHeart,
  LuGift,
  LuSparkles,
  LuStar,
  LuShoppingBag,
} from "react-icons/lu";

import HomeCombos from "./HomeCombos";
import Hero from "../../components/Home/Hero";
import Categories from "../Categories/Categories";
import TodaysDeals from "../../components/Home/TodaysDeals";
import FeaturedProducts from "../../components/Home/FeaturedProducts";
import WhyChooseUs from "../../components/Home/WhyChooseUs";

const benefits = [
  {
    icon: <LuTruck />,
    title: "Free Delivery",
    description: "On orders above ₹999",
  },
  {
    icon: <LuShieldCheck />,
    title: "Authentic Beauty",
    description: "Products you can trust",
  },
  {
    icon: <LuHeart />,
    title: "Curated For You",
    description: "Made for your routine",
  },
  {
    icon: <LuGift />,
    title: "Special Offers",
    description: "More glow, more savings",
  },
];

const collections = [
  {
    eyebrow: "THE SKINCARE EDIT",
    title: "Your skin deserves a little extra love.",
    description:
      "Discover skincare essentials that make everyday self-care special.",
    image:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1100&q=85",
    link: "/categories",
    label: "SHOP SKINCARE",
  },
  {
    eyebrow: "THE BEAUTY EDIT",
    title: "A little beauty. A lot of confidence.",
    description:
      "Find your favourites for effortless everyday beauty.",
    image:
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1100&q=85",
    link: "/featured-products",
    label: "EXPLORE BEAUTY",
  },
];

const SectionHeading = ({ eyebrow, title, description, link, linkText }) => (
  <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
    <div>
      <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#d63384] sm:text-xs">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-semibold tracking-tight text-[#30232a] sm:text-4xl lg:text-[46px]">
        {title}
      </h2>
      {description && (
        <p className="mt-3 max-w-xl text-sm leading-7 text-[#806d77]">
          {description}
        </p>
      )}
    </div>

    {link && (
      <Link
        to={link}
        className="group inline-flex items-center gap-2 border-b border-[#d63384] pb-2 text-xs font-bold uppercase tracking-wider text-[#b83270] transition-all hover:gap-4"
      >
        {linkText}
        <LuArrowUpRight size={16} />
      </Link>
    )}
  </div>
);

const Home = () => {
  return (
    <main className="w-full overflow-hidden bg-white text-[#30232a]">

      {/* TOP OFFER STRIP */}
      <div className="flex flex-wrap items-center justify-center gap-2 bg-[#d63384] px-4 py-3 text-center text-[10px] font-semibold uppercase tracking-[0.15em] text-white sm:text-xs">
        <LuSparkles size={14} />
        A little something for your everyday glow
        <span className="hidden sm:inline">|</span>
        <Link to="/deals" className="underline underline-offset-4">
          Explore Offers
        </Link>
      </div>

      {/* HERO */}
      <Hero />

      {/* BENEFITS */}
      <section className="border-y border-[#f4e5ec] bg-[#fffafd]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-[#f4e5ec] px-4 sm:grid-cols-4 sm:divide-y-0 lg:px-8">
          {benefits.map((item) => (
            <div
              key={item.title}
              className="flex items-center justify-center gap-3 px-3 py-5 sm:py-7"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fce8f0] text-xl text-[#d63384]">
                {item.icon}
              </span>
              <div>
                <h3 className="text-xs font-bold text-[#30232a] sm:text-sm">
                  {item.title}
                </h3>
                <p className="mt-1 text-[10px] text-[#8b7882] sm:text-xs">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
     <section className="bg-[#fffafd] py-10 sm:py-10 lg:py-0">
          <Categories />
     </section>

      {/* COLLECTION BANNERS */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mb-10 text-center">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#d63384] sm:text-xs">
              THE GLOW CART EDIT
            </p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[46px]">
              Beauty, Your Way.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[#806d77]">
              A thoughtfully curated collection for your everyday beauty moments.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {collections.map((item) => (
              <Link
                to={item.link}
                key={item.eyebrow}
                className="group relative min-h-[380px] overflow-hidden rounded-[24px] bg-[#fce8f0] sm:min-h-[470px]"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#21131b]/80 via-[#21131b]/15 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-10">
                  <p className="mb-3 text-[10px] font-bold tracking-[0.23em] text-white/80">
                    {item.eyebrow}
                  </p>
                  <h3 className="max-w-md text-3xl font-semibold leading-tight sm:text-4xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 max-w-sm text-sm leading-6 text-white/85">
                    {item.description}
                  </p>
                  <span className="mt-6 inline-flex items-center gap-2 border-b border-white/80 pb-2 text-xs font-bold tracking-widest">
                    {item.label}
                    <LuArrowUpRight className="transition group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TODAY'S DEALS */}
      <section className="bg-[#fff5f8] py-16 sm:py-20 lg:py-0">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionHeading
            eyebrow="A little more for less"
            title="Today's Best Deals"
            description="Your favourite beauty picks at prices worth loving."
            link="/deals"
            linkText="Shop All Deals"
          />
          <TodaysDeals />
        </div>
      </section>

      {/* COMBOS */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionHeading
            eyebrow="More beauty, more savings"
            title="Beauty Combos"
            description="Beautifully paired essentials. Better value in every bundle."
            link="/combos"
            linkText="Explore All Combos"
          />
          <HomeCombos />
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="bg-[#fffafd] py-16 sm:py-20 lg:py-0">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <FeaturedProducts />
        </div>
      </section>

      {/* ROUTINE BANNERS */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mb-10 text-center">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#d63384]">
              YOUR BEAUTY, YOUR WAY
            </p>
            <h2 className="text-3xl font-semibold sm:text-4xl lg:text-[46px]">
              Make Every Day a Glow Day.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Link
              to="/categories"
              className="group relative h-[300px] overflow-hidden rounded-[24px] sm:h-[380px]"
            >
              <img
                src="https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85"
                alt="Skincare collection"
                loading="lazy"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-7 left-7 text-white sm:bottom-10 sm:left-10">
                <p className="mb-2 text-[10px] font-bold tracking-[0.2em]">
                  SKINCARE ROUTINE
                </p>
                <h3 className="text-2xl font-semibold sm:text-3xl">
                  Love the Skin You're In.
                </h3>
                <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold">
                  Explore Skincare <LuArrowRight />
                </p>
              </div>
            </Link>

            <Link
              to="/combos"
              className="group relative h-[300px] overflow-hidden rounded-[24px] sm:h-[380px]"
            >
              <img
                src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1000&q=85"
                alt="Beauty essentials and makeup"
                loading="lazy"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-7 left-7 text-white sm:bottom-10 sm:left-10">
                <p className="mb-2 text-[10px] font-bold tracking-[0.2em]">
                  BEAUTY COMBOS
                </p>
                <h3 className="text-2xl font-semibold sm:text-3xl">
                  Your Favourites, Together.
                </h3>
                <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold">
                  Discover Combos <LuArrowRight />
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* BRAND STORY */}
      <section className="overflow-hidden bg-[#fce8f0] py-16 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 md:grid-cols-2 lg:gap-20 lg:px-8">
          <div>
            <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.25em] text-[#b83270] sm:text-xs">
              A LITTLE ABOUT US
            </p>
            <h2 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Your Beauty. Your Choices. Your Glow.
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-7 text-[#765d69] sm:text-base">
              At Glow Cart, we bring together beauty, skincare and personal
              care essentials in one convenient destination. Discover your
              next favourite and make every routine a little more special.
            </p>
            <Link
              to="/categories"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#d63384] px-7 py-4 text-xs font-bold tracking-widest text-white shadow-lg shadow-pink-300/40 transition hover:-translate-y-1 hover:bg-[#b83270]"
            >
              EXPLORE COLLECTION
              <LuArrowRight size={17} />
            </Link>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="aspect-[4/4.3] overflow-hidden rounded-[48%_48%_20px_20px] bg-white p-3 shadow-xl shadow-pink-200/50">
              <img
                src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85"
                alt="Glow Cart beauty collection"
                loading="lazy"
                className="h-full w-full rounded-[48%_48%_16px_16px] object-cover"
              />
            </div>
            <div className="absolute -bottom-5 -left-3 flex items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-xl sm:-left-10">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#fff0f5] text-xl text-[#d63384]">
                <LuSparkles />
              </span>
              <div>
                <p className="text-sm font-bold">Welcome to Glow Cart</p>
                <p className="mt-1 text-[10px] text-gray-500">
                  Your everyday beauty destination
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mb-10 text-center">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#d63384] sm:text-xs">
              THE GLOW CART ADVANTAGE
            </p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[46px]">
              A Better Way to Shop Beauty.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[#806d77]">
              A convenient shopping experience, a carefully selected collection
              and service you can count on.
            </p>
          </div>
          <WhyChooseUs />
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-4 pb-16 sm:pb-20 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-[#d63384] px-6 py-14 text-center sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full border-[40px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -right-16 h-80 w-80 rounded-full border-[50px] border-white/10" />

          <div className="relative">
            <span className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-2xl text-white">
              <LuStar />
            </span>
            <p className="mb-4 text-[10px] font-bold tracking-[0.25em] text-white/75 sm:text-xs">
              YOUR BEAUTY JOURNEY STARTS HERE
            </p>
            <h2 className="mx-auto max-w-2xl text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find Your Next Favourite.
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-white/85">
              Explore skincare, makeup and personal care essentials.
              Your next beauty favourite is just a click away.
            </p>
            <Link
              to="/featured-products"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-white px-8 py-4 text-xs font-bold tracking-widest text-[#b83270] shadow-lg transition hover:-translate-y-1 hover:bg-[#fff0f5]"
            >
              EXPLORE PRODUCTS
              <LuShoppingBag size={17} />
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
};

export default Home;
