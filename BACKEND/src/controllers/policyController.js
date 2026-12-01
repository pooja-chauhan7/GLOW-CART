
import sanitizeHtml from "sanitize-html";
import Policy from "../models/Policy.js";

// Default titles for existing policy types
const allowedPolicies = {
  "privacy-policy": "Privacy Policy",
  "return-refund-policy": "Return & Refund Policy",
  "exchange-policy": "Exchange Policy",
  "cancellation-policy": "Cancellation Policy",
  "shipping-delivery-policy": "Shipping & Delivery Policy",
  "terms-and-conditions": "Terms & Conditions",
};

// Generate slug from policy title
const createSlug = (value) => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

// Sanitize policy HTML
const sanitizeContent = (content) => {
  return sanitizeHtml(content, {
    allowedTags: [
      "h1", "h2", "h3", "h4",
      "p", "br", "strong", "b", "em", "i",
      "u", "ul", "ol", "li", "a", "blockquote",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
    },
    allowedSchemes: ["http", "https", "mailto"],
  });
};

// GET: Fetch all policies
export const getPolicies = async (req, res) => {
  try {
    const policies = await Policy.find().sort({ title: 1 });

    return res.status(200).json({
      success: true,
      policies,
    });
  } catch (error) {
    console.error("Get policies error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch policies",
    });
  }
};

// GET: Fetch single policy by slug
export const getPolicyBySlug = async (req, res) => {
  try {
    const policy = await Policy.findOne({
      slug: req.params.slug,
    });

    if (!policy) {
      return res.status(404).json({
        success: false,
        message: "Policy not found",
      });
    }

    return res.status(200).json({
      success: true,
      policy,
    });
  } catch (error) {
    console.error("Get policy error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch policy",
    });
  }
};

// POST: Add new policy or update existing policy
export const savePolicy = async (req, res) => {
  try {
    const { title, content } = req.body;

    let { slug } = req.body;

    // Generate slug if not provided
    if (!slug && title) {
      slug = createSlug(title);
    }

    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid policy title or slug",
      });
    }

    if (!title && !allowedPolicies[slug]) {
      return res.status(400).json({
        success: false,
        message: "Policy title is required",
      });
    }

    if (typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter policy content",
      });
    }

    const policyTitle =
      typeof title === "string" && title.trim()
        ? title.trim()
        : allowedPolicies[slug];

    const safeContent = sanitizeContent(content);

    const policy = await Policy.findOneAndUpdate(
      { slug },
      {
        $set: {
          title: policyTitle,
          content: safeContent,
          updatedBy: req.user.id,
        },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Policy saved successfully",
      policy,
    });
  } catch (error) {
    console.error("Save policy error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A policy with this slug already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to save policy",
    });
  }
};

// DELETE: Delete policy by MongoDB ID
export const deletePolicy = async (req, res) => {
  try {
    const policy = await Policy.findByIdAndDelete(req.params.id);

    if (!policy) {
      return res.status(404).json({
        success: false,
        message: "Policy not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Policy deleted successfully",
    });
  } catch (error) {
    console.error("Delete policy error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete policy",
    });
  }
};

