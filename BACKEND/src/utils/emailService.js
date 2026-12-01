
import sendEmail from "./mailer.js";

// Escape dynamic values before inserting them into HTML
const escapeHTML = (value = "") => {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
};

export const sendOtpEmail = async (email, otp) => {
  return sendEmail({
    to: email,
    subject: "Glow Cart - Verification OTP",
    text: `Your OTP is ${otp}. It is valid for 5 minutes.`,
    html: `
      <h2>Welcome to Glow Cart!</h2>
      <h1 style="color:#e83e8c;">${otp}</h1>
      <p>Your OTP is valid for 5 minutes.</p>
    `,
  });
};

export const sendWelcomeEmail = async (user) => {
  return sendEmail({
    to: user.email,
    subject: "Welcome to Glow Cart",
    text: `Welcome ${user.name} to Glow Cart!`,
    html: `<h2>Welcome ${user.name} to Glow Cart!</h2>`,
  });
};

export const sendLoginEmail = async (user) => {
  return sendEmail({
    to: user.email,
    subject: "Glow Cart Login Notification",
    text: `Hello ${user.name}, your account was used to log in.`,
    html: `<h2>Hello ${user.name}!</h2><p>Your account was used to log in.</p>`,
  });
};

export const sendContactEmail = async ({
  name,
  email,
  subject,
  message,
}) => {
  return sendEmail({
    to: process.env.ADMIN_EMAIL,
    replyTo: email,
    subject: `Glow Cart Contact: ${subject}`,
    text: `
Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}
    `,
    html: `
      <h2>New Contact Message - Glow Cart</h2>
      <p><b>Name:</b> ${name}</p>
      <p><b>Email:</b> ${email}</p>
      <p><b>Subject:</b> ${subject}</p>
      <p><b>Message:</b> ${message}</p>
    `,
  });
};

// Order Confirmation Email
export const sendOrderConfirmationEmail = async (order) => {
  const customerName = escapeHTML(order.address?.fullName || "Customer");
  const orderId = escapeHTML(order.orderId || order._id);
  const address = order.address || {};

  const items = (order.items || []).map((item) => ({
    name: escapeHTML(item.name || item.product?.name || "Product"),
    quantity: Number(item.quantity || 1),
    price: Number(item.price || 0),
  }));

  const itemsHTML = items.map((item) => `
    <tr>
      <td style="padding:12px;border-bottom:1px solid #f3dce7;">
        ${item.name}
      </td>
      <td style="padding:12px;text-align:center;border-bottom:1px solid #f3dce7;">
        ${item.quantity}
      </td>
      <td style="padding:12px;text-align:right;border-bottom:1px solid #f3dce7;">
        ₹${(item.price * item.quantity).toFixed(2)}
      </td>
    </tr>
  `).join("");

  const deliveryAddress = [
    address.addressLine,
    address.city,
    address.state,
    address.pincode,
  ].filter(Boolean).map(escapeHTML).join(", ");

  return sendEmail({
    to: address.email,
    subject: `Glow Cart - Order Confirmed (${orderId})`,

    text: `
Hello ${customerName},

Thank you for shopping with Glow Cart!

Your order has been successfully placed.

Order ID: ${orderId}
Payment Method: Cash on Delivery
Payment Status: Pending
Order Status: Placed

${items.map((item) => `${item.name} x ${item.quantity} = ₹${(item.price * item.quantity).toFixed(2)}`).join("\n")}

Total Amount: ₹${Number(order.total || 0).toFixed(2)}

Delivery Address:
${deliveryAddress}

Thank you for choosing Glow Cart!
    `,

    html: `
      <div style="background:#fff5f9;padding:30px 12px;font-family:Arial,sans-serif;">
        <div style="max-width:600px;margin:auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #f5dce8;">

          <div style="background:#e83e8c;padding:25px;text-align:center;color:white;">
            <h1 style="margin:0;">Glow Cart</h1>
            <p style="margin:8px 0 0;">Your beauty, your glow!</p>
          </div>

          <div style="padding:25px;">
            <h2 style="color:#e83e8c;">Order Confirmed!</h2>

            <p>Hi ${customerName},</p>

            <p>Thank you for shopping with Glow Cart. Your order has been successfully placed.</p>

            <div style="background:#fff5f9;padding:15px;border-radius:8px;">
              <p><b>Order ID:</b> ${orderId}</p>
              <p><b>Order Status:</b> Placed</p>
              <p><b>Payment Method:</b> Cash on Delivery</p>
              <p><b>Payment Status:</b> Pending</p>
            </div>

            <h3 style="color:#e83e8c;margin-top:25px;">Order Summary</h3>

            <table style="width:100%;border-collapse:collapse;">
              <thead>
                <tr style="background:#fff5f9;">
                  <th style="padding:12px;text-align:left;">Product</th>
                  <th style="padding:12px;">Qty</th>
                  <th style="padding:12px;text-align:right;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHTML}
              </tbody>
            </table>

            <h3 style="text-align:right;color:#e83e8c;">
              Total: ₹${Number(order.total || 0).toFixed(2)}
            </h3>

            <h3 style="color:#e83e8c;">Delivery Address</h3>
            <p>
              ${customerName}<br/>
              ${deliveryAddress}
            </p>

            <p style="margin-top:25px;">
              We are excited to deliver your order!
            </p>

            <p>Thank you for choosing <b>Glow Cart</b>.</p>
          </div>

          <div style="background:#fff5f9;padding:15px;text-align:center;color:#777;font-size:12px;">
            © Glow Cart. All rights reserved.
          </div>

        </div>
      </div>
    `,
  });
};
