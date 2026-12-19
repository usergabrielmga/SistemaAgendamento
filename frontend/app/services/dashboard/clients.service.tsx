import axios from "../../lib/api"

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/clients`;

export const getClients = async () => {
  const response = await axios.get(API_URL);
  return response.data;
}