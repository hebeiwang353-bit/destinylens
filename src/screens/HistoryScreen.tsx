import React, { useEffect, useLayoutEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useMingpanStore } from '../stores/mingpanStore';
import { useQuestionStore } from '../stores/questionStore';
import { useAuthStore } from '../stores/authStore';

type HistoryScreenProps = NativeStackScreenProps<RootStackParamList, 'History'>;

/**
 * 历史记录页面
 * 展示用户的命盘和提问历史记录
 */
export const HistoryScreen: React.FC<HistoryScreenProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<'mingpan' | 'questions'>('mingpan');
  
  const { mingpanHistory } = useMingpanStore();
  const { questionHistory } = useQuestionStore();
  const { user } = useAuthStore();

  /**
   * 清理历史页头部右侧用户信息（移动到页面内单独一行）
   */
  useLayoutEffect(() => {
    navigation.setOptions({ headerRight: undefined });
  }, [navigation]);

  /**
   * 渲染命盘历史记录
   */
  const renderMingpanHistory = () => {
    if (mingpanHistory.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>暂无命盘记录</Text>
          <Text style={styles.emptySubtext}>快去生成您的第一个命盘吧！</Text>
          <TouchableOpacity style={styles.newMingpanButton} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.newMingpanButtonText}>+ 新命盘</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <ScrollView style={styles.historyList}>
        {mingpanHistory.map((mingpan: any) => (
          <TouchableOpacity
            key={mingpan.id}
            style={styles.historyItem}
            onPress={() => navigation.navigate('Mingpan', { mingpanData: mingpan })}
          >
            <View style={styles.itemHeader}>
              <Text style={styles.itemTitle}>
                {(mingpan.person_name || '未命名')} · {mingpan.birth_date} {mingpan.birth_time}
              </Text>
              <Text style={styles.itemSubtitle}>
                {mingpan.birth_city} · {mingpan.gender === 'male' ? '男' : '女'}
              </Text>
            </View>
            <View style={styles.baziDisplay}>
              <Text style={styles.baziText}>
                {mingpan.bazi_data.year.heaven}{mingpan.bazi_data.year.earth} |
                {mingpan.bazi_data.month.heaven}{mingpan.bazi_data.month.earth} |
                {mingpan.bazi_data.day.heaven}{mingpan.bazi_data.day.earth} |
                {mingpan.bazi_data.time.heaven}{mingpan.bazi_data.time.earth}
              </Text>
            </View>
            <View style={styles.itemFooter}>
              <Text style={styles.itemDate}>
                {new Date(mingpan.created_at).toLocaleDateString('zh-CN')}
              </Text>
              <Text style={styles.viewDetail}>查看详情 ›</Text>
            </View>
            <View style={styles.itemActions}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.analysisBtn]}
                onPress={() => navigation.navigate('Analysis', { mingpanData: mingpan, mingpanId: mingpan.id })}
              >
                <Text style={styles.actionBtnText}>AI分析</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.chatBtn]}
                onPress={() => navigation.navigate('Chat', { mingpanData: mingpan })}
              >
                <Text style={styles.actionBtnText}>聊天记录</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
        {/* 新命盘按钮 */}
        <TouchableOpacity style={styles.newMingpanButtonInline} onPress={handleNewMingpan}>
          <Text style={styles.newMingpanButtonText}>+ 新命盘</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  /**
   * 渲染提问历史记录
   */
  const renderQuestionHistory = () => {
    if (questionHistory.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>暂无提问记录</Text>
          <Text style={styles.emptySubtext}>快去咨询AI命理师吧！</Text>
        </View>
      );
    }

    return (
      <ScrollView style={styles.historyList}>
        {questionHistory.map((question: any) => (
          <TouchableOpacity
            key={question.id}
            style={styles.historyItem}
            onPress={() => {
              // 可以查看详细的问答记录
              Alert.alert(
                '问答详情',
                `问题：${question.question}\n\n回答：${question.answer}`,
                [{ text: '确定' }]
              );
            }}
          >
            <View style={styles.itemHeader}>
              <Text style={styles.itemTitle} numberOfLines={2}>
                {question.question}
              </Text>
              <Text style={styles.itemSubtitle} numberOfLines={2}>
                {question.answer}
              </Text>
            </View>
            <View style={styles.itemFooter}>
              <Text style={styles.itemDate}>
                {new Date(question.created_at).toLocaleDateString('zh-CN')}
              </Text>
              <Text style={styles.viewDetail}>查看详情 ›</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  /**
   * 清空历史记录
   */
  const handleClearHistory = () => {
    Alert.alert(
      '清空历史记录',
      `确定要清空所有${activeTab === 'mingpan' ? '命盘' : '提问'}记录吗？`,
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '确定', 
          onPress: () => {
            if (activeTab === 'mingpan') {
              // 清空命盘历史
              Alert.alert('提示', '命盘历史记录已清空');
            } else {
              // 清空提问历史
              Alert.alert('提示', '提问历史记录已清空');
            }
          }
        }
      ]
    );
  };

  /**
   * 处理“+ 新命盘”按钮：VIP用户进入信息录入页；非VIP弹出升级提示并跳转VIP页
   */
  const handleNewMingpan = () => {
    if (user?.is_vip) {
      navigation.navigate('Home');
      return;
    }
    Alert.alert(
      '升级VIP',
      '创建新命盘需要VIP权限，是否前往升级？',
      [
        { text: '取消', style: 'cancel' },
        { text: '去升级', onPress: () => navigation.navigate('Vip') },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* 用户信息行（头像 + 昵称） */}
      <TouchableOpacity style={styles.userRow} onPress={() => navigation.navigate('Profile')}>
        {user?.avatar_url ? (
          <Image source={{ uri: user.avatar_url }} style={styles.userRowAvatar} />
        ) : (
          <View style={[styles.userRowAvatar, styles.headerAvatarFallback]}>
            <Text style={styles.headerAvatarEmoji}>👤</Text>
          </View>
        )}
        <Text style={styles.userRowName}>{user?.nickname || '用户'}</Text>
      </TouchableOpacity>
      {/* 标签页切换 */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'mingpan' && styles.activeTab
          ]}
          onPress={() => setActiveTab('mingpan')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'mingpan' && styles.activeTabText
          ]}>
            命盘记录 ({mingpanHistory.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'questions' && styles.activeTab
          ]}
          onPress={() => setActiveTab('questions')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'questions' && styles.activeTabText
          ]}>
            提问记录 ({questionHistory.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* 内容区域 */}
      <View style={styles.contentContainer}>
        {activeTab === 'mingpan' ? renderMingpanHistory() : renderQuestionHistory()}
      </View>

      {/* 底部操作栏移除（不显示） */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#8B5CF6',
  },
  tabText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#8B5CF6',
    fontWeight: '600',
  },
  contentContainer: {
    flex: 1,
  },
  historyList: {
    padding: 16,
  },
  historyItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  itemHeader: {
    marginBottom: 8,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  itemSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  baziDisplay: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
  },
  baziText: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
    fontWeight: '500',
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  itemDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  viewDetail: {
    fontSize: 12,
    color: '#8B5CF6',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  bottomBar: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    flexDirection: 'row',
    gap: 12,
  },
  newMingpanButtonBar: {
    flex: 1,
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  clearButton: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
  },
  clearButtonText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '600',
  },
  newMingpanButton: {
    marginTop: 16,
    backgroundColor: '#10B981',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  newMingpanButtonInline: {
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 24,
  },
  newMingpanButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  itemActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  analysisBtn: {
    backgroundColor: '#8B5CF6',
  },
  chatBtn: {
    backgroundColor: '#4B5563',
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  headerUserContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E5E7EB',
  },
  headerAvatarFallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerAvatarEmoji: {
    fontSize: 16,
  },
  headerNickname: {
    maxWidth: 120,
    fontSize: 12,
    color: '#374151',
    fontWeight: '600',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  userRowAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E5E7EB',
    marginRight: 10,
  },
  userRowName: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '600',
  },
});

export default HistoryScreen;
