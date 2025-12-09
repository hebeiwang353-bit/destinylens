import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useAuthStore } from '../stores/authStore';

type VipScreenProps = NativeStackScreenProps<RootStackParamList, 'Vip'>;

/**
 * VIP会员套餐配置
 */
const VIP_PLANS = [
  {
    id: 'monthly',
    name: '月度会员',
    price: 28,
    originalPrice: 38,
    duration: '1个月',
    features: [
      '无限次AI命理分析',
      '无限次AI对话咨询',
      '专属命理师服务',
      '详细运势报告',
      '优先客服支持'
    ],
    popular: false,
    color: '#8B5CF6',
  },
  {
    id: 'quarterly',
    name: '季度会员',
    price: 68,
    originalPrice: 98,
    duration: '3个月',
    features: [
      '无限次AI命理分析',
      '无限次AI对话咨询',
      '专属命理师服务',
      '详细运势报告',
      '优先客服支持',
      '生辰八字详解',
      '流年运势预测'
    ],
    popular: true,
    color: '#F59E0B',
  },
  {
    id: 'yearly',
    name: '年度会员',
    price: 198,
    originalPrice: 298,
    duration: '12个月',
    features: [
      '无限次AI命理分析',
      '无限次AI对话咨询',
      '专属命理师服务',
      '详细运势报告',
      '优先客服支持',
      '生辰八字详解',
      '流年运势预测',
      '择日择吉服务',
      '姓名分析服务',
      '终身档案保存'
    ],
    popular: false,
    color: '#10B981',
  },
];

/**
 * VIP购买页面
 * 提供不同会员套餐选择和支付功能
 */
export const VipScreen: React.FC<VipScreenProps> = ({ navigation }) => {
  const [selectedPlan, setSelectedPlan] = useState<string>('quarterly');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const { user, updateUserVipStatus } = useAuthStore();

  /**
   * 处理购买
   */
  const handlePurchase = async (planId: string) => {
    if (!user) {
      Alert.alert('提示', '请先登录后再购买');
      return;
    }

    if (user.is_vip) {
      Alert.alert('提示', '您已经是VIP会员了');
      return;
    }

    const plan = VIP_PLANS.find(p => p.id === planId);
    if (!plan) {
      return;
    }

    Alert.alert(
      '确认购买',
      `您确定要购买${plan.name}（¥${plan.price}）吗？`,
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '确认', 
          onPress: async () => {
            setIsProcessing(true);
            try {
              // 模拟支付处理
              await new Promise(resolve => setTimeout(resolve, 2000));
              
              // 更新用户VIP状态
              const vipExpiryDate = new Date();
              if (planId === 'monthly') {
                vipExpiryDate.setMonth(vipExpiryDate.getMonth() + 1);
              } else if (planId === 'quarterly') {
                vipExpiryDate.setMonth(vipExpiryDate.getMonth() + 3);
              } else if (planId === 'yearly') {
                vipExpiryDate.setFullYear(vipExpiryDate.getFullYear() + 1);
              }

              await updateUserVipStatus(true, vipExpiryDate.toISOString());
              
              Alert.alert(
                '购买成功',
                `恭喜您成为${plan.name}！VIP权益已生效。`,
                [{ text: '确定', onPress: () => navigation.goBack() }]
              );
            } catch {
              Alert.alert('购买失败', '支付处理失败，请重试');
            } finally {
              setIsProcessing(false);
            }
          }
        }
      ]
    );
  };

  /**
   * 渲染VIP套餐卡片
   */
  const renderVipPlan = (plan: typeof VIP_PLANS[0]) => {
    const isSelected = selectedPlan === plan.id;
    const discount = Math.round(((plan.originalPrice - plan.price) / plan.originalPrice) * 100);

    return (
      <TouchableOpacity
        key={plan.id}
        style={[
          styles.planCard,
          isSelected && styles.planCardSelected,
          { borderColor: plan.color }
        ]}
        onPress={() => setSelectedPlan(plan.id)}
        disabled={isProcessing}
      >
        {plan.popular && (
          <View style={[styles.popularBadge, { backgroundColor: plan.color }]}>
            <Text style={styles.popularBadgeText}>推荐</Text>
          </View>
        )}
        
        <View style={styles.planHeader}>
          <Text style={styles.planName}>{plan.name}</Text>
          <Text style={styles.planDuration}>{plan.duration}</Text>
        </View>

        <View style={styles.priceContainer}>
          <Text style={styles.planPrice}>¥{plan.price}</Text>
          <Text style={styles.originalPrice}>¥{plan.originalPrice}</Text>
          <Text style={[styles.discountBadge, { color: plan.color }]}>
            省{discount}%
          </Text>
        </View>

        <View style={styles.featuresContainer}>
          {plan.features.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <Text style={[styles.featureIcon, { color: plan.color }]}>✓</Text>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.purchaseButton, { backgroundColor: plan.color }]}
          onPress={() => handlePurchase(plan.id)}
          disabled={isProcessing}
        >
          <Text style={styles.purchaseButtonText}>
            {isProcessing && selectedPlan === plan.id ? '处理中...' : '立即购买'}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  /**
   * 渲染当前VIP状态
   */
  const renderVipStatus = () => {
    if (!user?.is_vip) {
      return (
        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>您还不是VIP会员</Text>
          <Text style={styles.statusText}>升级VIP，享受专业命理服务</Text>
        </View>
      );
    }

    const expiryDate = user.vip_expire_date ? new Date(user.vip_expire_date) : null;
    const daysLeft = expiryDate ? Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 0;

    return (
      <View style={[styles.statusCard, styles.vipStatusCard]}>
        <Text style={styles.statusTitle}>✨ VIP会员</Text>
        <Text style={styles.statusText}>
          {daysLeft > 0 ? `剩余${daysLeft}天` : '已过期'}
        </Text>
        {expiryDate && (
          <Text style={styles.statusSubtext}>
            到期时间：{expiryDate.toLocaleDateString('zh-CN')}
          </Text>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* VIP状态 */}
        {renderVipStatus()}

        {/* 页面标题 */}
        <View style={styles.header}>
          <Text style={styles.title}>选择VIP套餐</Text>
          <Text style={styles.subtitle}>升级会员，享受专业命理服务</Text>
        </View>

        {/* VIP套餐列表 */}
        <View style={styles.plansContainer}>
          {VIP_PLANS.map(renderVipPlan)}
        </View>

        {/* VIP权益说明 */}
        <View style={styles.benefitsCard}>
          <Text style={styles.benefitsTitle}>VIP专享权益</Text>
          <View style={styles.benefitsList}>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>🎯</Text>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>专业命理分析</Text>
                <Text style={styles.benefitDesc}>基于传统八字理论，结合AI技术提供精准分析</Text>
              </View>
            </View>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>💬</Text>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>智能对话咨询</Text>
                <Text style={styles.benefitDesc}>24小时AI命理师在线，随时解答您的疑问</Text>
              </View>
            </View>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>📊</Text>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>详细运势报告</Text>
                <Text style={styles.benefitDesc}>事业、财运、感情、健康全方位运势分析</Text>
              </View>
            </View>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>🔒</Text>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>隐私安全保障</Text>
                <Text style={styles.benefitDesc}>您的个人信息和命理数据严格保密</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 购买须知 */}
        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>购买须知</Text>
          <Text style={styles.noticeText}>
            • VIP会员权益自购买之日起生效{'\n'}
            • 会员到期后自动恢复为普通用户权限{'\n'}
            • 支持随时升级更高等级套餐{'\n'}
            • 购买后不支持退款，请谨慎选择{'\n'}
            • 如有问题请联系客服支持
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  content: {
    padding: 16,
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  vipStatusCard: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  statusText: {
    fontSize: 14,
    color: '#6B7280',
  },
  statusSubtext: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  plansContainer: {
    gap: 16,
    marginBottom: 24,
  },
  planCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    borderWidth: 2,
    position: 'relative',
  },
  planCardSelected: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  popularBadge: {
    position: 'absolute',
    top: -8,
    right: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  popularBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  planName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  planDuration: {
    fontSize: 14,
    color: '#6B7280',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  planPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 16,
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
    marginRight: 8,
  },
  discountBadge: {
    fontSize: 12,
    fontWeight: '600',
  },
  featuresContainer: {
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureIcon: {
    fontSize: 14,
    marginRight: 8,
    fontWeight: 'bold',
  },
  featureText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  purchaseButton: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  purchaseButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  benefitsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  benefitsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  benefitsList: {
    gap: 16,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  benefitIcon: {
    fontSize: 24,
    marginRight: 12,
    marginTop: 2,
  },
  benefitContent: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  benefitDesc: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  noticeCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 16,
  },
  noticeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  noticeText: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
  },
});

export default VipScreen;