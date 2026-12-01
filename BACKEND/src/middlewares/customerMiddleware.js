const customerMiddleware = (req, res, next) => {
  if (req.user?.role?.toLowerCase() === "admin") {
    return res.status(403).json({
      success: false,
      message: "Wishlist is available for customer accounts only.",
    });
  }

  next();
};

export default customerMiddleware;