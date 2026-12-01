
import Order from "../models/Order.js";

export const getAnalytics = async (req, res) => {
  try {
    const orders = await Order.find()
      .select("total paymentMethod paymentStatus orderStatus createdAt");

    const totalOrders = orders.length;

    const deliveredOrders = orders.filter(
      (order) => order.orderStatus === "Delivered"
    ).length;

    const cancelledOrders = orders.filter(
      (order) => order.orderStatus === "Cancelled"
    ).length;

    const pendingOrders = orders.filter(
      (order) =>
        ["Placed", "Processing", "Shipped"].includes(order.orderStatus)
    ).length;

    // Only successfully paid orders count as paid revenue.
    const paidRevenue = orders
      .filter(
        (order) =>
          order.paymentStatus === "Paid" &&
          order.orderStatus !== "Cancelled"
      )
      .reduce((sum, order) => sum + Number(order.total || 0), 0);

    const onlineOrders = orders.filter(
      (order) => order.paymentMethod === "Online"
    ).length;

    const codOrders = orders.filter(
      (order) => order.paymentMethod === "COD"
    ).length;

    res.status(200).json({
      success: true,
      analytics: {
        totalOrders,
        deliveredOrders,
        cancelledOrders,
        pendingOrders,
        paidRevenue,
        onlineOrders,
        codOrders,
      },
    });
  } catch (error) {
    console.error("Analytics Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch analytics",
    });
  }
};
