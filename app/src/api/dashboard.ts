import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

// Tạo instance dùng chung để không phải lặp lại cấu hình
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Lấy dữ liệu thống kê hôm nay (Tab: Ca Của Tôi)
 * Endpoint: GET /orders/dashboard
 */
export  const getTodayStats = async (token: string) => {
  try {
    const response = await apiClient.get('/orders/dashboard', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error: unknown) {
    console.error('Error fetching today stats:', error);
    throw error;
  }
};

/**
 * Lấy báo cáo toàn bộ thời gian (Tab: Toàn Bộ)
 * Endpoint: GET /orders/reports/all-time
 */
export const getAllTimeStats = async (token: string) => {
  try {
    const response = await apiClient.get('/orders/reports/all-time', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error: unknown) {
    console.error('Error fetching all-time stats:', error);
    throw error;
  }
};