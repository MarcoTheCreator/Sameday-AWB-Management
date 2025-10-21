import { AuthProvider, UserIdentity } from "react-admin";
import axios from "axios";

export const authProvider: AuthProvider = {

    async login({username, password}) {
        try {
            const response = await axios.post('/api/authenticate', 
                {},
                {
                    headers: {
                        "Content-Type": "application/json",
                        "X-Auth-Username": username,
                        "X-Auth-Password": password
                    }
                });

            localStorage.setItem("auth-token", response.data.token);
            localStorage.setItem("user-data", JSON.stringify({
                id: Math.floor(Math.random() * (99 - 1 + 1)) + 1,
                fullName: username
            }));
                        
            return Promise.resolve();

        } catch (error: any) {
            console.error('Authentication error:', error.response || error);
            throw new Error(error.response?.data?.message || "Invalid credentials!");
        }
    },

    async logout() {
        localStorage.removeItem("auth-token");
        localStorage.removeItem("user-data");
    },

    async checkError({ status }: { status: number }) {
        if(status === 401 || status === 403) {
            localStorage.removeItem("auth-token");
            throw new Error("Session expired");
        }
    },

    async checkAuth() {
        const token = localStorage.getItem("auth-token");
        
        if (!token) {
            throw new Error("Authentication Required");
        }
        
        return Promise.resolve();
    },

    async getIdentity(): Promise<UserIdentity> {
        const userData = localStorage.getItem("user-data");

        if (userData) {
            const user = JSON.parse(userData);
            return {
                id: user.id,
                fullName: user.fullName,
                avatar: undefined
            };
        }
        
        return {
            id: '',
            fullName: 'User',
            avatar: undefined
        };
    },
};