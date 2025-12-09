import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '@/types';
import { authService } from '@/services/supabase';

/**
 * 认证状态接口
 */
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * 认证行为接口
 */
interface AuthActions {
  login: (phone: string, password: string) => Promise<boolean>;
  register: (phone: string, password: string, smsCode: string) => Promise<boolean>;
  logout: () => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
  checkAuthStatus: () => Promise<void>;
  updateUser: (user: Partial<User>) => void;
  updateUserVipStatus: (isVip: boolean, vipExpireDate?: string) => Promise<boolean>;
}

/**
 * 认证存储类型
 */
type AuthStore = AuthState & AuthActions;

/**
 * 认证状态管理
 */
export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // 状态
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // 行为
      login: async (phone: string, password: string) => {
        set({ isLoading: true, error: null });
        
        try {
          const result = await authService.signIn(phone, password);
          
          if (result.success && result.data?.user) {
            // 构造用户信息
            const user = result.data.user as any; // Cast user to any to avoid type check issues with incomplete Supabase types
            const metadata = (user.user_metadata || {}) as any;
            
            const userInfo = {
              id: user.id,
              phone: user.phone || phone,
              nickname: metadata.nickname || '测试用户',
              avatar_url: metadata.avatar_url,
              is_vip: metadata.is_vip || false,
              vip_expire_date: metadata.vip_expire_date,
              free_questions: metadata.free_questions || 3,
              created_at: user.created_at,
              updated_at: user.updated_at || new Date().toISOString(),
            } as User;

            set({
              user: userInfo,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
            return true;
          }
          
          set({
            error: result.error || '登录失败',
            isLoading: false,
          });
          return false;
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '登录失败',
            isLoading: false,
          });
          return false;
        }
      },

      register: async (phone: string, password: string, smsCode: string) => {
        set({ isLoading: true, error: null });
        
        try {
          const result = await authService.signUp(phone, password, smsCode);
          
          if (result.success) {
            set({
              isLoading: false,
              error: null,
            });
            return true;
          }
          
          set({
            error: result.error || '注册失败',
            isLoading: false,
          });
          return false;
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '注册失败',
            isLoading: false,
          });
          return false;
        }
      },

      logout: async () => {
        set({ isLoading: true });
        
        try {
          await authService.signOut();
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '退出失败',
            isLoading: false,
          });
        }
      },

      signOut: async () => {
        await get().logout();
      },

      clearError: () => {
        set({ error: null });
      },

      checkAuthStatus: async () => {
        try {
          const result = await authService.getCurrentUser();
          
          if (result.data?.user) {
            const user = result.data.user as any;
            const metadata = (user.user_metadata || {}) as any;

            const userInfo = {
              id: user.id,
              phone: user.phone || '',
              nickname: metadata.nickname || '用户',
              avatar_url: metadata.avatar_url,
              is_vip: metadata.is_vip || false,
              vip_expire_date: metadata.vip_expire_date,
              free_questions: metadata.free_questions || 3,
              created_at: user.created_at,
              updated_at: user.updated_at,
            } as User;

            set({
              user: userInfo,
              isAuthenticated: true,
              error: null,
            });
          } else {
            set({
              user: null,
              isAuthenticated: false,
            });
          }
        } catch (error) {
          set({
            user: null,
            isAuthenticated: false,
            error: error instanceof Error ? error.message : '检查认证状态失败',
          });
        }
      },

      updateUser: (userUpdates: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: { ...currentUser, ...userUpdates },
          });
        }
      },

      updateUserVipStatus: async (isVip: boolean, vipExpireDate?: string) => {
        const currentUser = get().user;
        if (!currentUser) return false;

        set({ isLoading: true, error: null });
        
        try {
          const result = await authService.updateUser({
            is_vip: isVip,
            vip_expire_date: vipExpireDate,
          });

          if (result.success) {
            set({
              user: { 
                ...currentUser, 
                is_vip: isVip,
                vip_expire_date: vipExpireDate,
              },
              isLoading: false,
              error: null,
            });
            return true;
          } else {
            set({
              error: result.error || '更新VIP状态失败',
              isLoading: false,
            });
            return false;
          }
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '更新VIP状态失败',
            isLoading: false,
          });
          return false;
        }
      },
    }),
    {
      name: 'auth-storage', // 存储键名
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ 
        // 只持久化用户信息和认证状态
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);