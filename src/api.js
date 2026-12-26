import axios from "axios";
const api = axios.create({
    baseURL: "https://jsonplaceholder.typicode.com",
    timeout: 5000,
});

api.interceptors.response.use(
    (response) => response,

    (error) => {
        if (axios.isCancel(error)) {
            return Promise.reject(error)
        }

        let message = error.message

        if (error.code === "ECONNABORTED") {
            message = "server timeout"
        } else if (error.response) {
            message = error.response.data?.message || `server error: ${error.response.status}`
        } else if (error.request) {
            message = "Unable to connect to the server. Please try again later."
        }
        return Promise.reject(new Error(message))
    }
);

export default api