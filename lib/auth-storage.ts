import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'user_auth_token';
export const authStorage = {
  saveToken: async (token: string) => {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } catch (error) {
      console.error('Lỗi khi lưu token:', error);
    }
  },

  getToken: async () => {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch (error) {
      console.error('Lỗi khi lấy token:', error);
      return null;
    }
  },

  // Xóa token khi đăng xuất
  removeToken: async () => {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } catch (error) {
      console.error('Lỗi khi xóa token:', error);
    }
  },
};