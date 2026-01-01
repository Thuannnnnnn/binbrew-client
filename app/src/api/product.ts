import Axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export interface Product {
  productID: string;
  name: string;
  description: string;
  price: number;
}

export const fetchAllProducts = async (): Promise<Product[]> => {
  try {
    const response = await Axios.get<Product[]>(`${API_BASE_URL}/products`);
    return response.data;
  } catch (error: unknown) {
    console.error('Error fetching products:', error);
    throw error;
  }
};