import axios from "../../lib/api"

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/dashboard`;

export async function getDashboardStats() {
  const response = await axios.get(`${API_URL}/stats`);
  return response.data;
}