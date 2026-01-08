import axios from "axios";

function getBaseUrl() {
  if (typeof window !== "undefined") {
    return "";
  }
  if (process.env.NEXT_PUBLIC_URL) {
    return `https://${process.env.NEXT_PUBLIC_URL}`;
  }
  return "http://localhost:3000";
}

export const apiClient = axios.create({
  baseURL: getBaseUrl(),
});
