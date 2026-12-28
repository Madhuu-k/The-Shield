import axios from "axios"

const api = axios.create({
    baseURL: "http://127.0.0.1:8000",
});

export const getErrorMessage = (error) => {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return detail.map((item) => item.msg).join(", ");
    if (!error.response) return "Cannot reach the backend. Check that it is running on port 8000.";
    return "Something went wrong.";
};

export default api

// every 404 from this backend means the in-memory session is gone
api.interceptors.response.use(undefined, (error) => {
    if (error.response?.status === 404) window.dispatchEvent(new Event("shield:expired"));
    return Promise.reject(error);
});
