import axios from 'axios';

export const login = async (username: string, password: string) => {
    try {
        const response = await axios.post(`${process.env.EXPO_PUBLIC_API_URL}/auth/signin`, {
            username,
            password,
        });
        return response.data;
    } catch (error) {
        throw error;
    }
}