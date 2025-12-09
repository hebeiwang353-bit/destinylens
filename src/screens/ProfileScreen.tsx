import React, { useLayoutEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
  TouchableWithoutFeedback,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useAuthStore } from '../stores/authStore';
import { useMingpanStore } from '../stores/mingpanStore';
import { feedbackService } from '../services/supabase';

type ProfileScreenProps = NativeStackScreenProps<RootStackParamList, 'Profile'>;

/**
 * 个人中心页面
 * 展示用户信息、VIP状态、历史记录入口和设置功能
 */
export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { user, signOut, updateUser } = useAuthStore();
  const { mingpanHistory } = useMingpanStore();
  const [nickname, setNickname] = useState(user?.nickname || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [smsCode, setSmsCode] = useState('');
  const [smsCountdown, setSmsCountdown] = useState(0);
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [sentCode, setSentCode] = useState<string>('');
  const [codeError, setCodeError] = useState<string>('');
  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');

  // 历史账号显示“返回”到历史页
  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <TouchableOpacity onPress={() => navigation.navigate('History')} style={styles.headerBack}>
          <Text style={styles.headerBackText}>返回</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  /**
   * 处理退出登录
   */
  const handleLogout = () => {
    Alert.alert(
      '退出登录',
      '确定要退出登录吗？',
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '确定', 
          onPress: async () => {
            try {
              await signOut();
              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            } catch {
              Alert.alert('退出失败', '退出登录失败，请重试');
            }
          }
        }
      ]
    );
  };

  /**
   * 渲染用户信息卡片
   */
  const renderUserInfo = () => {
    if (!user) return null;

    const isVip = user.is_vip;
    const expiryDate = user.vip_expire_date ? new Date(user.vip_expire_date) : null;
    const daysLeft = expiryDate ? Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 0;

    return (
      <View style={styles.userInfoCard}>
        <View style={styles.userHeader}>
          <TouchableOpacity
            style={styles.avatar}
            onPress={async () => {
              if (!user) return;
              const url = `https://i.pravatar.cc/120?u=${user.id}`;
              updateUser({ avatar_url: url });
              Alert.alert('成功', '头像已更新');
            }}
          >
            <Text style={styles.avatarText}>👤</Text>
          </TouchableOpacity>
          <View style={styles.userDetails}>
            <Text style={styles.userPhone}>{user.phone}</Text>
            <View style={styles.vipStatus}>
              {isVip ? (
                <>
                  <Text style={styles.vipBadge}>✨ VIP会员</Text>
                  <Text style={styles.vipExpiry}>
                    {daysLeft > 0 ? `剩余${daysLeft}天` : '已过期'}
                  </Text>
                </>
              ) : (
                <Text style={styles.normalBadge}>普通用户</Text>
              )}
            </View>
          </View>
        </View>
        
        {isVip && expiryDate && (
          <Text style={styles.vipExpiryDate}>
            到期时间：{expiryDate.toLocaleDateString('zh-CN')}
          </Text>
        )}
      </View>
    );
  };

  /**
   * 渲染统计信息
   */
  const renderStatistics = () => {
    const totalMingpan = mingpanHistory.length;
    const totalQuestions = 0; // 可以从questionStore获取

    return (
      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{totalMingpan}</Text>
          <Text style={styles.statLabel}>命盘记录</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{totalQuestions}</Text>
          <Text style={styles.statLabel}>提问次数</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{user?.is_vip ? '∞' : '5'}</Text>
          <Text style={styles.statLabel}>剩余次数</Text>
        </View>
      </View>
    );
  };

  /**
   * 点击昵称行开启编辑
   */
  const handleNameTap = () => {
    setIsEditingName(true);
  };

  /**
   * 轻触空白保存昵称
   */
  const handleNameSave = () => {
    const newName = nickname.trim();
    if (!isEditingName) return;
    if (!newName) {
      Alert.alert('提示', '昵称不能为空');
      return;
    }
    updateUser({ nickname: newName });
    setIsEditingName(false);
  };

  /**
   * 点击手机号行开启编辑
   */
  const handlePhoneTap = () => {
    setIsEditingPhone(true);
  };

  /**
   * 发送短信验证码（模拟）
   */
  const sendSms = () => {
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      Alert.alert('提示', '请输入正确的手机号');
      return;
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setSentCode(code);
    setCodeError('');
    setSmsCountdown(60);
    const t = setInterval(() => {
      setSmsCountdown(prev => {
        if (prev <= 1) { clearInterval(t); return 0; }
        return prev - 1;
      });
    }, 1000);
    Alert.alert('成功', '验证码已发送');
  };

  /**
   * 轻触空白保存手机号（需验证码6位）
   */
  const handlePhoneSave = () => {
    if (!isEditingPhone) return;
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      Alert.alert('提示', '请输入正确的手机号');
      return;
    }
    if (smsCode.length !== 6) {
      setCodeError('请输入6位验证码');
      return;
    }
    if (sentCode && smsCode !== sentCode) {
      setCodeError('验证码错误');
      return;
    }
    updateUser({ phone });
    setIsEditingPhone(false);
    Alert.alert('成功', '手机号已更新');
  };

  /**
   * 轻触空白统一保存
   */
  const handleBlankTap = () => {
    if (isEditingName) handleNameSave();
    if (isEditingPhone) handlePhoneSave();
  };

  const renderActions = () => {
    return (
      <View style={styles.actionsCard}>
        {!user?.is_vip && (
          <TouchableOpacity style={styles.upgradeBtn} onPress={() => navigation.navigate('Vip')}>
            <Text style={styles.upgradeBtnText}>升级VIP</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.actionRow} onPress={() => Alert.alert('关于我们', '测试测试测试')}>
          <Text style={styles.actionLabel}>关于我们</Text>
          <Text style={styles.actionArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionRow} onPress={() => setFeedbackVisible(true)}>
          <Text style={styles.actionLabel}>问题反馈</Text>
          <Text style={styles.actionArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionRow, { borderBottomWidth: 0 }]} onPress={handleLogout}>
          <Text style={[styles.actionLabel, { color: '#DC2626' }]}>退出登录</Text>
          <Text style={[styles.actionArrow, { color: '#DC2626' }]}>›</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <TouchableWithoutFeedback onPress={handleBlankTap}>
      <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* 用户信息 */}
        {renderUserInfo()}

        {/* 统计信息 */}
        {renderStatistics()}

        {/* 基本信息（两行点击编辑） */}
        <View style={styles.basicCard}>
          <Text style={styles.sectionTitle}>基本信息</Text>
          <TouchableOpacity style={styles.row} onPress={handleNameTap} activeOpacity={0.8}>
            <Text style={styles.rowLabel}>用户名</Text>
            {!isEditingName ? (
              <Text style={styles.rowValue}>{user?.nickname || '用户'}</Text>
            ) : (
              <TextInput
                style={styles.inlineInput}
                placeholder="请输入新昵称"
                placeholderTextColor="#9CA3AF"
                value={nickname}
                onChangeText={setNickname}
                maxLength={16}
                autoFocus
              />
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.row} onPress={handlePhoneTap} activeOpacity={0.8}>
            <Text style={styles.rowLabel}>手机号</Text>
            {!isEditingPhone ? (
              <Text style={styles.rowValue}>{user?.phone || ''}</Text>
            ) : (
              <View style={styles.phoneEditInline}>
                <TextInput
                  style={styles.inlineInput}
                  placeholder="请输入新手机号"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                  maxLength={11}
                />
                <TouchableOpacity
                  style={[styles.smsBtnSmall, smsCountdown > 0 && styles.smsBtnDisabled]}
                  disabled={smsCountdown > 0}
                  onPress={sendSms}
                >
                  <Text style={styles.smsBtnSmallText}>{smsCountdown > 0 ? `${smsCountdown}s` : '获取验证码'}</Text>
                </TouchableOpacity>
              </View>
            )}
          </TouchableOpacity>

          {isEditingPhone && (
            <View style={styles.codeRow}>
              <View style={styles.codeRowInner}>
                <TextInput
                  style={[styles.inlineInput, { flex: 1 }]}
                  placeholder="请输入6位验证码"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="number-pad"
                  value={smsCode}
                  onChangeText={(v) => { setSmsCode(v); setCodeError(''); }}
                  maxLength={6}
                />
                <TouchableOpacity style={styles.confirmBtn} onPress={handlePhoneSave}>
                  <Text style={styles.confirmBtnText}>确认</Text>
                </TouchableOpacity>
              </View>
              {codeError ? <Text style={styles.codeError}>{codeError}</Text> : null}
            </View>
          )}
        </View>

        {renderActions()}

        

        {/* 版本信息 */}
        <Text style={styles.versionText}>版本 1.0.0</Text>
      </View>
      
      {/* 反馈弹窗 */}
      {feedbackVisible && (
        <View style={styles.feedbackOverlay}>
          <View style={styles.feedbackModal}>
            <Text style={styles.feedbackTitle}>问题反馈</Text>
            <TextInput
              style={styles.feedbackInput}
              placeholder="请描述您的问题..."
              placeholderTextColor="#9CA3AF"
              value={feedbackText}
              onChangeText={setFeedbackText}
              multiline
              maxLength={500}
            />
            <View style={styles.feedbackBtns}>
              <TouchableOpacity style={styles.feedbackCancel} onPress={() => { setFeedbackVisible(false); setFeedbackText(''); }}>
                <Text style={styles.feedbackCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.feedbackSubmit}
                onPress={async () => {
                  if (!feedbackText.trim()) { Alert.alert('提示', '请输入反馈内容'); return; }
                  const uid = user?.id || 'anonymous';
                  const res = await feedbackService.createFeedback({ user_id: uid, content: feedbackText.trim() });
                  if (res.success) { Alert.alert('成功', '反馈已提交'); setFeedbackVisible(false); setFeedbackText(''); }
                  else { Alert.alert('失败', res.error || '提交失败'); }
                }}
              >
                <Text style={styles.feedbackSubmitText}>提交</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      </ScrollView>
    </TouchableWithoutFeedback>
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
  userInfoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
  },
  userDetails: {
    flex: 1,
  },
  userPhone: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  vipStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vipBadge: {
    fontSize: 14,
    color: '#F59E0B',
    fontWeight: '600',
    marginRight: 8,
  },
  vipExpiry: {
    fontSize: 12,
    color: '#6B7280',
  },
  normalBadge: {
    fontSize: 14,
    color: '#6B7280',
  },
  vipExpiryDate: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8B5CF6',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E5E7EB',
  },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  menuItem: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuItemFirst: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  menuItemLast: {
    borderBottomWidth: 0,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 16,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  menuArrow: {
    fontSize: 20,
    color: '#9CA3AF',
  },
  logoutButton: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  logoutButtonText: {
    color: '#DC2626',
    fontSize: 16,
    fontWeight: '600',
  },
  actionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  upgradeBtn: {
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  upgradeBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  actionLabel: { fontSize: 14, color: '#374151', fontWeight: '600' },
  actionArrow: { fontSize: 20, color: '#9CA3AF' },
  feedbackOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedbackModal: {
    width: '86%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  feedbackTitle: { fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 10 },
  feedbackInput: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: '#374151',
    backgroundColor: '#F9FAFB',
  },
  feedbackBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 12 },
  feedbackCancel: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: '#E5E7EB' },
  feedbackCancelText: { color: '#374151', fontSize: 14 },
  feedbackSubmit: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: '#8B5CF6' },
  feedbackSubmitText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  versionText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  editCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  basicCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    gap: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#374151' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  rowLabel: { fontSize: 14, color: '#374151', fontWeight: '600' },
  rowValue: { fontSize: 14, color: '#1F2937' },
  inlineInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: '#374151',
    backgroundColor: '#F9FAFB',
    marginLeft: 12,
  },
  phoneEditInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginLeft: 12,
  },
  smsBtnSmall: { backgroundColor: '#10B981', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8 },
  smsBtnSmallText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  codeRow: { paddingTop: 4 },
  codeRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  confirmBtn: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  confirmBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  codeError: { marginTop: 6, fontSize: 12, color: '#DC2626' },
  editTitle: { fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 8 },
  editRow: { gap: 6 },
  editInputRow: { flexDirection: 'row', justifyContent: 'space-between' },
  editLabel: { fontSize: 14, fontWeight: '600', color: '#374151' },
  editLabelSmall: { fontSize: 12, color: '#6B7280' },
  editValue: { fontSize: 14, color: '#1F2937' },
  saveBtn: { backgroundColor: '#8B5CF6', paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  saveBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  smsRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 },
  smsBtn: { backgroundColor: '#10B981', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  smsBtnDisabled: { backgroundColor: '#9CA3AF' },
  smsBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: '#374151',
    backgroundColor: '#F9FAFB',
    maxWidth: 200,
  },
  headerBack: { paddingHorizontal: 12, paddingVertical: 6 },
  headerBackText: { color: '#333', fontSize: 16, fontWeight: '600' },
});

export default ProfileScreen;
