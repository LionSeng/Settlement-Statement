import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  username: string;
  email: string;
  password: string; // 实际项目中应该加密存储
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  register: (username: string, email: string, password: string) => boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      register: (username, email, password) => {
        // 简单的注册逻辑，实际项目中应该更复杂
        const newUser: User = {
          id: Date.now().toString(),
          username,
          email,
          password // 实际项目中应该加密
        };
        set({ user: newUser, isAuthenticated: true });
        return true;
      },
      login: (email, password) => {
        // 简单的登录逻辑，实际项目中应该更复杂
        // 这里应该从存储中获取用户并验证密码
        // 为了演示，我们假设登录成功
        const user: User = {
          id: Date.now().toString(),
          username: email.split('@')[0],
          email,
          password
        };
        set({ user, isAuthenticated: true });
        return true;
      },
      logout: () => {
        set({ user: null, isAuthenticated: false });
      }
    }),
    {
      name: 'auth-storage'
    }
  )
);