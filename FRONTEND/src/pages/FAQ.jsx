
import { useState } from "react";
import { LuPlus, LuMinus, LuSparkles, LuMessageCircle } from "react-icons/lu";

function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: "What is Glow Cart?",
      answer:
        "Glow Cart is an online beauty store where you can discover skincare, makeup, haircare and other beauty products.",
    },
    {
      question: "How can I place an order?",
      answer:
        "Simply browse the products, select the product you want, add it to your cart and proceed to checkout.",
    },
    {
      question: "Do I need an account to place an order?",
      answer:
        "You may browse products without an account, but creating an account helps you manage your orders and personal details easily.",
    },
    {
      question: "What payment methods are available?",
      answer:
        "Glow Cart supports secure online payment methods. Available options may vary during checkout.",
    },
    {
      question: "How can I track my order?",
      answer:
        "Once your order is shipped, you can use the tracking details provided with your order confirmation to track your package.",
    },
    {
      question: "Can I cancel my order?",
      answer:
        "Order cancellation depends on the current status of your order. Please contact our support team as soon as possible if you want to cancel an order.",
    },
    {
      question: "What is your return policy?",
      answer:
        "Products may be eligible for return depending on their condition and the applicable return policy. Please check the return details before placing your order.",
    },
    {
      question: "How can I contact Glow Cart?",
      answer:
        "You can contact the Glow Cart support team through the contact information provided on our website.",
    },
  ];

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-[#fff8fb] px-4 py-14 sm:px-6 md:py-20">
      <div className="mx-auto max-w-4xl">

        {/* HEADER */}
        <div className="mb-12 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-pink-100 px-5 py-2 text-xs font-bold uppercase tracking-[2px] text-pink-600">
            <LuSparkles size={15} />
            We're Here to Help
          </div>

          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl md:text-5xl">
            Frequently Asked
            <span className="block text-pink-600">Questions</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
            Have questions about shopping with Glow Cart? Find quick answers
            to the things you need to know.
          </p>
        </div>

        {/* FAQ LIST */}
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={index}
                className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
                  isOpen
                    ? "border-pink-300 shadow-md shadow-pink-100"
                    : "border-pink-100 shadow-sm hover:border-pink-200 hover:shadow-md"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFAQ(index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-7"
                >
                  <span
                    className={`text-sm font-semibold sm:text-base ${
                      isOpen ? "text-pink-600" : "text-gray-800"
                    }`}
                  >
                    {faq.question}
                  </span>

                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition ${
                      isOpen
                        ? "bg-pink-600 text-white"
                        : "bg-pink-50 text-pink-600"
                    }`}
                  >
                    {isOpen ? (
                      <LuMinus size={19} />
                    ) : (
                      <LuPlus size={19} />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="border-t border-pink-100 px-5 pb-6 pt-4 sm:px-7">
                    <p className="text-sm leading-7 text-gray-600 sm:text-base">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* CONTACT SUPPORT */}
        <div className="mt-14 rounded-3xl bg-gradient-to-r from-pink-100 via-[#fff0f5] to-rose-100 px-6 py-10 text-center sm:px-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-pink-600 shadow-sm">
            <LuMessageCircle size={27} />
          </div>

          <h2 className="mt-5 text-2xl font-bold text-gray-900">
            Still Have Questions?
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-600">
            Can't find the answer you're looking for? Our team is here to
            help you with your shopping experience.
          </p>

          <a
            href="/contact"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-pink-600 px-8 py-3 text-sm font-bold text-white transition hover:bg-pink-700"
          >
            Contact Us
          </a>
        </div>

      </div>
    </div>
  );
}

export default FAQ;
