
import { useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import FeaturedProducts from "./components/Home/FeaturedProducts";
import WhyChooseUs from "./components/Home/WhyChooseUs";
import Home from "./pages/Home/Home";
import Deals from "./pages/Deals";
import Contact from "./pages/contact";
import FAQ from "./pages/FAQ";
import VerifyOtp from "./pages/VerifyOtp";
import AdminDashboard from "./pages/AdminDashboard";
import PaymentSuccess from "./pages/Orders/PaymentSuccess";
import Register from "./pages/Auth/Register";
import Login from "./pages/Auth/Login";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import PolicyPage from "./pages/Admin/Policies/PolicyPage";
import Navbar from "./components/Layout/Navbar";
import Footer from "./components/Layout/Footer";
import BackToTop from "./components/Layout/BackToTop";
import AuthPop from "./components/navigator/AuthPopup";
import TokenWatcher from "./components/common/TokenWatcher";
import ProductDetails from "./Product/ProductDetails";
import Categories from "./pages/Categories/Categories";
import ScrollToTop from "./components/Layout/ScrollToTop";
import Profile from "./pages/Profile/Profile";
import Cart from "./pages/Cart/Cart";
import Wishlist from "./pages/Wishlist/Wishlist";
import Checkout from "./pages/Checkout/Checkout";
import OrderDetails from "./pages/Orders/OrderDetails";
import OrderSuccess from "./pages/Orders/OrderSuccess";
import MyOrders from "./pages/Orders/MyOrders";
import Combos from "./pages/Combos/Combos";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const location = useLocation();
  const [showAuth, setShowAuth] = useState(false);

  const hideLayout =
    location.pathname === "/login" ||
    location.pathname === "/register" ||
    location.pathname === "/forgot-password" ||
    location.pathname.startsWith("/admin");
    

  return (
    <div className="min-h-screen">
      {!hideLayout && (
        <Navbar onSignIn={() => setShowAuth(true)} />
      )}

      <TokenWatcher />
 <ScrollToTop />
 
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/my-orders/:id" element={<OrderDetails />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/featured-products" element={<FeaturedProducts />} />
        <Route path="/why-choose-us" element={<WhyChooseUs />} />
<Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
<Route path="/policy/:slug" element={<PolicyPage />} />
        <Route path="/deals" element={<Deals />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/contact" element={<Contact />} />

        <Route path="/profile" element={<Profile />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/checkout" element={<Checkout />} />
<Route path="/combos" element={<Combos />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/my-orders" element={<MyOrders />} />
<Route path="/product/:id" element={<ProductDetails />} />
        {/* All admin pages */}
        <Route path="/admin/*" element={<AdminDashboard />} />
      </Routes>

      {!hideLayout && <Footer />}
      {!hideLayout && <BackToTop />}

      {showAuth && (
        <AuthPop onClose={() => setShowAuth(false)} />
      )}

      <ToastContainer
        position="top-right"
        autoClose={3000}
        theme="colored"
      />
    </div>
  );
}

export default App;
