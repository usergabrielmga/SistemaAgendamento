import axios from "axios";

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/login`;

export const login = async (username: string, password: string) => {
  const response = await axios.post(API_URL, {
    username,
    password,
  });

  return response.data;
};