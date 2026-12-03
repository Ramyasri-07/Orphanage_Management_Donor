import axios from "axios";

const configuredBaseUrl = (process.env.REACT_APP_API_URL || "").trim();

export const API_BASE_URL = (
    configuredBaseUrl ||
    (process.env.NODE_ENV === "production" ? "" : "http://localhost:5000")
).replace(/\/$/, "");

export const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 20000
});

export const assetUrl = (filename) => {
    if (!filename) {
        return "";
    }

    if (/^https?:\/\//i.test(filename)) {
        return filename;
    }

    return `${API_BASE_URL}/uploads/${encodeURIComponent(filename)}`;
};

export const adminHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("adminToken") || ""}`
});

export const getApiError = (error, fallback) =>
    error?.response?.data?.message || error?.message || fallback;
