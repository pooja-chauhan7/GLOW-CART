
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuChevronLeft,
  LuChevronRight,
  LuArrowRight,
  LuSparkles,
} from "react-icons/lu";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const slides = [
  {
    eyebrow: "YOUR BEAUTY DESTINATION",
    title: "Beauty Begins",
    highlight: "With You.",
    description:
      "Discover your favourite skincare, makeup and beauty essentials. Everything you need to feel confident and beautiful.",
    button: "SHOP NOW",
    offer: "BEAUTY MUST-HAVES",
    imageName: "slider1",
    background: "from-[#fff4f8] via-[#ffe8f0] to-[#fbd5e3]",
  },
  {
    eyebrow: "GLOW STARTS WITH YOU",
    title: "Love Your Skin",
    highlight: "Every Day.",
    description:
      "Make self-care a little more special with skincare favourites made for your everyday glow.",
    button: "EXPLORE SKINCARE",
    offer: "SKINCARE FAVOURITES",
    imageName: "slider2",
    background: "from-[#fff7fa] via-[#ffeaf1] to-[#f8d4e2]",
  },
  {
    eyebrow: "A LITTLE EXTRA GLAM",
    title: "Your Look.",
    highlight: "Your Rules.",
    description:
      "Explore makeup and beauty favourites that let your personality shine, every single day.",
    button: "DISCOVER MAKEUP",
    offer: "YOUR GLAM EDIT",
    imageName: "slider3",
    background: "from-[#fff4f8] via-[#fce5ee] to-[#f8d1e1]",
  },
];

function Hero() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [images, setImages] = useState([]);
  const [imageError, setImageError] = useState(false);

  // Fetch existing Cloudinary images
  useEffect(() => {
    let active = true;

    const fetchImages = async () => {
      try {
        const response = await fetch(`${API_URL}/upload`);

        if (!response.ok) {
          throw new Error("Unable to fetch banner images");
        }

        const data = await response.json();

        if (active && Array.isArray(data.images)) {
          setImages(data.images);
        }
   } catch (error) {
  console.error("Banner images error:", error);
  console.log("API URL:", API_URL);
}
    };

    fetchImages();

    return () => {
      active = false;
    };
  }, []);

  // Auto slide
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 5500);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setImageError(false);
  }, [activeSlide]);

  const slide = slides[activeSlide];

  // Match the same existing slider images
  const matchingImage = images.find((img) => {
    const imageId =
      img.public_id ||
      img.id ||
      img.filename ||
      img.original_filename ||
      img.display_name ||
      img.name ||
      "";

    const fileName = String(imageId)
      .split("/")
      .pop()
      .replace(/\.[^/.]+$/, "")
      .toLowerCase();

    return (
      fileName === slide.imageName ||
      fileName.startsWith(`${slide.imageName}_`) ||
      fileName.startsWith(`${slide.imageName}-`)
    );
  });

  const slideImage =
    matchingImage?.secure_url || matchingImage?.url || "";

  const nextSlide = () => {
    setActiveSlide((current) => (current + 1) % slides.length);
  };

  const previousSlide = () => {
    setActiveSlide(
      (current) => (current - 1 + slides.length) % slides.length
    );
  };

  return (
    <section className="bg-white px-3 py-4 sm:px-6 lg:px-10">
      <div
        className={`relative mx-auto max-w-[1500px] overflow-hidden rounded-2xl bg-gradient-to-br ${slide.background} transition-colors duration-700 sm:rounded-3xl`}
      >
        <div className="grid min-h-[490px] grid-cols-1 items-center md:min-h-[540px] md:grid-cols-2 lg:min-h-[590px]">

          {/* LEFT CONTENT */}
          <div className="relative z-10 px-7 pb-8 pt-12 sm:px-12 md:py-14 lg:px-16 xl:px-20">

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white/80 px-4 py-2 text-[10px] font-bold tracking-[2px] text-pink-700 shadow-sm sm:text-xs">
              <LuSparkles size={15} />
              {slide.eyebrow}
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-[#321722] sm:text-5xl lg:text-6xl xl:text-7xl">
              {slide.title}
              <span className="mt-2 block text-[#e80071]">
                {slide.highlight}
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-7 text-gray-600 sm:text-base">
              {slide.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                to="/featured-products"
                className="group inline-flex items-center gap-3 rounded-full bg-[#e80071] px-7 py-3.5 text-xs font-bold tracking-wider text-white shadow-lg shadow-pink-300/40 transition duration-300 hover:-translate-y-1 hover:bg-[#c90060] sm:text-sm"
              >
                {slide.button}
                <LuArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                to="/deals"
                className="border-b border-pink-500 pb-1 text-sm font-bold text-pink-700 transition hover:text-[#e80071]"
              >
                Explore Offers
              </Link>
            </div>

            {/* BEAUTY HIGHLIGHTS */}
            <div className="mt-10 border-t border-pink-200/80 pt-6">
              <p className="mb-4 text-[10px] font-bold tracking-[2px] text-pink-700">
                EVERYTHING YOU LOVE, IN ONE PLACE
              </p>

              <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-[#754457]">
                <span>✦ Skincare</span>
                <span>✦ Makeup</span>
                <span>✦ Haircare</span>
                <span>✦ Self Care</span>
              </div>
            </div>
          </div>

          {/* RIGHT IMAGE */}
          <div className="relative flex min-h-[320px] items-center justify-center px-7 pb-16 sm:px-12 md:min-h-[540px] md:px-8 md:py-10">

            <div className="absolute h-64 w-64 rounded-full bg-white/50 blur-3xl sm:h-80 sm:w-80 lg:h-96 lg:w-96" />

            <div className="relative w-full max-w-[540px]">

              {slideImage && !imageError ? (
                <img
                  key={slideImage}
                  src={slideImage}
                  alt={slide.offer}
                  onError={() => setImageError(true)}
                  className="relative z-10 h-[280px] w-full rounded-2xl border-4 border-white/80 object-cover shadow-2xl shadow-pink-900/10 transition duration-700 sm:h-[350px] md:h-[390px] lg:h-[440px]"
                />
              ) : (
                <div className="relative z-10 flex h-[280px] w-full flex-col items-center justify-center rounded-2xl border-4 border-white bg-white/70 shadow-xl sm:h-[350px] md:h-[390px] lg:h-[440px]">
                  <LuSparkles size={42} className="text-pink-400" />
                  <p className="mt-4 font-bold text-pink-700">
                    Glow Cart Beauty Edit
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {slide.offer}
                  </p>
                </div>
              )}

              {/* FLOATING LABEL */}
              <div className="absolute -right-2 top-5 z-20 rounded-xl border border-pink-100 bg-white/95 px-4 py-3 shadow-lg sm:-right-4 sm:top-8">
                <p className="text-[9px] font-bold tracking-[2px] text-pink-600">
                  GLOW CART
                </p>
                <p className="mt-1 text-xs font-bold text-gray-800">
                  {slide.offer}
                </p>
              </div>

              <div className="absolute -bottom-5 -left-2 z-20 rounded-xl border border-pink-100 bg-white/95 px-4 py-3 shadow-lg sm:-left-4">
                <p className="text-xs font-bold text-gray-900">
                  Your Everyday Beauty Edit
                </p>
                <p className="mt-1 text-[10px] text-gray-500">
                  Curated for your glow
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* PREVIOUS BUTTON */}
        <button
          type="button"
          onClick={previousSlide}
          aria-label="Previous banner"
          className="absolute left-3 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-pink-100 bg-white text-gray-800 shadow-md transition hover:bg-[#e80071] hover:text-white sm:left-5 sm:h-11 sm:w-11"
        >
          <LuChevronLeft size={22} />
        </button>

        {/* NEXT BUTTON */}
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next banner"
          className="absolute right-3 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-pink-100 bg-white text-gray-800 shadow-md transition hover:bg-[#e80071] hover:text-white sm:right-5 sm:h-11 sm:w-11"
        >
          <LuChevronRight size={22} />
        </button>

        {/* SLIDER DOTS */}
        <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2">
          {slides.map((item, index) => (
            <button
              key={item.imageName}
              type="button"
              onClick={() => setActiveSlide(index)}
              aria-label={`Go to banner ${index + 1}`}
              aria-current={activeSlide === index ? "true" : undefined}
              className={`h-2 rounded-full transition-all duration-300 ${
                activeSlide === index
                  ? "w-8 bg-[#e80071]"
                  : "w-2 bg-pink-300 hover:bg-pink-500"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Hero;
