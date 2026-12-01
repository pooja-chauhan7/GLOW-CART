import { useState } from "react";

function Contact() {
const [formData, setFormData] = useState({
name: "",
email: "",
subject: "",
message: "",
});

const handleChange = (e) => {
setFormData({
...formData,
[e.target.name]: e.target.value,
});
};

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch(
  `${import.meta.env.VITE_API_URL}/api/contact`,
  {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to send message");
    }

    alert("Thank you! Your message has been sent successfully.");

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  } catch (error) {
    console.error("Contact form error:", error);
    alert(error.message || "Unable to send message. Please try again.");
  }
};

return ( <div className="min-h-screen bg-pink-50 px-5 py-12"> <div className="mx-auto max-w-6xl"> <div className="mb-10 text-center"> <h1 className="mb-3 text-4xl font-bold text-pink-600">
Contact Us </h1> <p className="mx-auto max-w-2xl text-gray-600">
We'd love to hear from you! Have questions about our beauty
products or your order? We're here to help you glow. </p> </div>

```
    <div className="grid gap-8 rounded-2xl bg-white p-6 shadow-lg md:grid-cols-2 md:p-10">
      <div className="flex flex-col justify-center">
        <h2 className="mb-4 text-2xl font-bold text-gray-800">
          Get in Touch
        </h2>

        <p className="mb-8 leading-7 text-gray-600">
          Your satisfaction is our priority. Contact us for product
          information, order assistance, or any other queries.
        </p>

        <div className="mb-6 flex items-start gap-4">
          <div className="rounded-full bg-pink-100 p-3 text-pink-600">
            ✉
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">Email Us</h3>
            <p className="text-gray-600">admin@glowcart.com</p>
          </div>
        </div>

        <div className="mb-6 flex items-start gap-4">
          <div className="rounded-full bg-pink-100 p-3 text-pink-600">
            ♡
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">
              Customer Support
            </h3>
            <p className="text-gray-600">
              We're happy to help with your questions and concerns.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div className="rounded-full bg-pink-100 p-3 text-pink-600">
            ✨
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">
              Our Promise
            </h3>
            <p className="text-gray-600">
              Making your beauty shopping experience simple and
              delightful is our goal.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-pink-50 p-6">
        <h2 className="mb-2 text-2xl font-bold text-gray-800">
          Send Us a Message
        </h2>

        <p className="mb-6 text-sm text-gray-600">
          Fill out the form and let us know how we can help.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
              className="w-full rounded-lg border border-pink-200 bg-white px-4 py-3 outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              className="w-full rounded-lg border border-pink-200 bg-white px-4 py-3 outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Subject
            </label>
            <input
              type="text"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              placeholder="Enter subject"
              required
              className="w-full rounded-lg border border-pink-200 bg-white px-4 py-3 outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Your Message
            </label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Write your message here..."
              rows="4"
              required
              className="w-full resize-none rounded-lg border border-pink-200 bg-white px-4 py-3 outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-pink-600 py-3 font-semibold text-white transition hover:bg-pink-700"
          >
            Send Message
          </button>
        </form>
      </div>
    </div>

    <div className="mt-10 text-center">
      <h2 className="mb-2 text-2xl font-bold text-pink-600">
        Thank You for Choosing Glow Cart!
      </h2>
      <p className="text-gray-600">
        Your beauty journey matters to us. Stay beautiful, stay glowing!
      </p>
    </div>
  </div>
</div>


);
}

export default Contact;
