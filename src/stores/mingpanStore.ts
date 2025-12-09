import { create } from 'zustand';
import { Mingpan } from '@/types';
import { mingpanService } from '@/services/supabase';

/**
 * 命盘状态接口
 */
interface MingpanState {
  mingpans: Mingpan[];
  mingpanHistory: Mingpan[];
  currentMingpan: Mingpan | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * 命盘行为接口
 */
interface MingpanActions {
  loadUserMingpans: (userId: string) => Promise<void>;
  loadMingpanById: (id: string) => Promise<void>;
  createMingpan: (mingpanData: Omit<Mingpan, 'id' | 'created_at'>) => Promise<boolean>;
  saveMingpan: (mingpanData: Omit<Mingpan, 'id' | 'created_at'>) => Promise<boolean>;
  setCurrentMingpan: (mingpan: Mingpan | null) => void;
  clearError: () => void;
}

/**
 * 命盘存储类型
 */
type MingpanStore = MingpanState & MingpanActions;

/**
 * 命盘状态管理
 */
export const useMingpanStore = create<MingpanStore>((set, get) => ({
  // 状态
  mingpans: [],
  mingpanHistory: [],
  currentMingpan: null,
  isLoading: false,
  error: null,

  // 行为
  /**
   * 加载用户的命盘列表并同步到历史
   */
  loadUserMingpans: async (userId: string) => {
    set({ isLoading: true, error: null });
    
    try {
      const result = await mingpanService.getUserMingpans(userId);
      
      if (result.success && result.data) {
        set({
          mingpans: result.data,
          mingpanHistory: result.data,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          error: result.error || '加载命盘列表失败',
          isLoading: false,
        });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '加载命盘列表失败',
        isLoading: false,
      });
    }
  },

  loadMingpanById: async (id: string) => {
    set({ isLoading: true, error: null });
    
    try {
      const result = await mingpanService.getMingpanById(id);
      
      if (result.success && result.data) {
        set({
          currentMingpan: result.data,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          error: result.error || '加载命盘详情失败',
          isLoading: false,
        });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '加载命盘详情失败',
        isLoading: false,
      });
    }
  },

  createMingpan: async (mingpanData: Omit<Mingpan, 'id' | 'created_at'>) => {
    /**
     * 创建并保存新的命盘，更新当前命盘与历史列表
     */
    set({ isLoading: true, error: null });
    
    try {
      const result = await mingpanService.createMingpan(mingpanData);
      
      if (result.success && result.data) {
        const newMingpan = result.data;
        const currentMingpans = get().mingpans;
        const currentHistory = get().mingpanHistory;
        
        set({
          mingpans: [newMingpan, ...currentMingpans],
          mingpanHistory: [newMingpan, ...currentHistory],
          currentMingpan: newMingpan,
          isLoading: false,
          error: null,
        });
        return newMingpan;
      } else {
        set({
          error: result.error || '创建命盘失败',
          isLoading: false,
        });
        return null;
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '创建命盘失败',
        isLoading: false,
      });
      return null;
    }
  },

  setCurrentMingpan: (mingpan: Mingpan | null) => {
    set({ currentMingpan: mingpan });
  },

  saveMingpan: async (mingpanData: Omit<Mingpan, 'id' | 'created_at'>) => {
    /**
     * 保存命盘到后端并同步到本地列表与历史
     */
    set({ isLoading: true, error: null });
    
    try {
      const result = await mingpanService.createMingpan(mingpanData);
      
      if (result.success && result.data) {
        const newMingpan = result.data;
        const currentMingpans = get().mingpans;
        const currentHistory = get().mingpanHistory;
        
        set({
          mingpans: [newMingpan, ...currentMingpans],
          mingpanHistory: [newMingpan, ...currentHistory],
          currentMingpan: newMingpan,
          isLoading: false,
          error: null,
        });
        return newMingpan;
      } else {
        set({
          error: result.error || '保存命盘失败',
          isLoading: false,
        });
        return null;
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '保存命盘失败',
        isLoading: false,
      });
      return null;
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));
