import { getProducts } from "./api";
import { getAccessToken } from "./auth";

const PRODUCTS_API_BASE_URL = import.meta.env.VITE_PRODUCTS_API_BASE_URL || "https://sharif-lost-found-production.up.railway.app";

function normalizeCategoryName(categoryName) {
  if (!categoryName) return "other";
  return categoryName.toLowerCase().trim().replace(/\s+/g, "_");
}

export function mapProductToItem(product) {
  const latitude = product?.location?.latitude;
  const longitude = product?.location?.longitude;

  return {
    id: String(product?.id ?? ""),
    name: product?.itemName || "—",
    category: normalizeCategoryName(product?.categoryName),
    categoryLabel: product?.categoryName || "سایر",
    description: product?.description || "",
    x: latitude,
    y: longitude,
    locationText:
      typeof latitude === "number" && typeof longitude === "number"
        ? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
        : "نامشخص",
    timestamp: product?.reportedAt || new Date().toISOString(),
    createdAt: product?.reportedAt || new Date().toISOString(),
    type: (product?.type || "LOST").toLowerCase(),
    status: (product?.status || "OPEN").toLowerCase(),
    relatedProfile: product?.applicant?.email || "",
    applicantName: product?.applicant?.fullName || "",
    raw: product,
  };
}

export async function fetchProductsAsItems() {
  const response = await getProducts();
  const products = Array.isArray(response?.data)
    ? response.data
    : Array.isArray(response)
      ? response
      : [];

  return products.map(mapProductToItem);
}

/**
 * Create a new product/item
 * @param {Object} itemData - Item data
 * @param {string} itemData.itemName - Name of the item
 * @param {string} itemData.description - Description/notes
 * @param {string} itemData.type - "LOST" or "FOUND"
 * @param {string} itemData.status - "OPEN" or "CLOSED"
 * @param {string} itemData.reportedAt - ISO timestamp
 * @param {string} itemData.categoryName - Category name
 * @param {number} itemData.locationLongitude - Longitude coordinate
 * @param {number} itemData.locationLatitude - Latitude coordinate
 * @returns {Promise<Object>} Created product data
 */
export async function createProduct(itemData) {
  const token = getAccessToken();
  if (!token) {
    throw new Error("Authentication required. Please log in.");
  }

  const response = await fetch(`${PRODUCTS_API_BASE_URL}/api/product`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify(itemData),
  });

  const data = await response.json();

  if (!response.ok) {
    const errorMessage = data?.message || data?.error || "Failed to create item";
    throw new Error(errorMessage);
  }

  return data;
}
