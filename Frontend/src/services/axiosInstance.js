import axios from "axios";

const axiosInstance = axios.create({
    baseURL: "http://localhost:5000",
    withCredentials: true,  // 💥 Important for cookies (JWT)
});

// Automatically refresh token on 401
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                await axiosInstance.post("/auth/refresh-token");
                return axiosInstance(originalRequest); // retry original API
            } catch (refreshError) {
                console.log("Refresh token failed");
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;
