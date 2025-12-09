import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { authService } from '../services/supabase';
import { validatePhone, validatePassword } from '../utils/validation';

type RegisterScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Register'>;

/**
 * 注册屏幕组件
 * 提供用户注册功能，包含手机号验证、密码验证和短信验证码
 */
export default function RegisterScreen() {
  const navigation = useNavigation<RegisterScreenNavigationProp>();
  
  // 表单状态
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [smsSent, setSmsSent] = useState(false);
  const [smsCountdown, setSmsCountdown] = useState(0);

  /**
   * 发送短信验证码
   */
  const sendSmsCode = async () => {
    // 验证手机号格式
    if (!validatePhone(phone)) {
      Alert.alert('错误', '请输入正确的手机号');
      return;
    }

    setIsLoading(true);
    try {
      // 模拟发送短信验证码
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSmsSent(true);
      setSmsCountdown(60);
      
      // 倒计时
      const timer = setInterval(() => {
        setSmsCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      Alert.alert('成功', '验证码已发送到您的手机');
    } catch {
      Alert.alert('错误', '发送验证码失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 处理注册
   */
  const handleRegister = async () => {
    // 表单验证
    if (!validatePhone(phone)) {
      Alert.alert('错误', '请输入正确的手机号');
      return;
    }

    if (!validatePassword(password)) {
      Alert.alert('错误', '密码必须至少6位字符');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('错误', '两次输入的密码不一致');
      return;
    }

    if (!smsCode || smsCode.length !== 6) {
      Alert.alert('错误', '请输入6位验证码');
      return;
    }

    setIsLoading(true);
    try {
      // 调用注册API
      const result = await authService.signUp(phone, password, smsCode);
      
      if (!result.success) {
        Alert.alert('注册失败', result.error || '注册失败');
        return;
      }

      Alert.alert(
        '注册成功',
        '恭喜您注册成功！',
        [
          {
            text: '确定',
            onPress: () => navigation.navigate('Login'),
          },
        ]
      );
    } catch {
      Alert.alert('错误', '注册失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>创建账户</Text>
          <Text style={styles.subtitle}>开始您的命理之旅</Text>
        </View>

        <View style={styles.form}>
          {/* 手机号输入 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>手机号</Text>
            <View style={styles.phoneInputContainer}>
              <TextInput
                style={styles.phoneInput}
                placeholder="请输入手机号"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                maxLength={11}
                textContentType="telephoneNumber"
                autoComplete="off"
              />
              <TouchableOpacity
                style={[
                  styles.smsButton,
                  (smsCountdown > 0 || !phone || isLoading) && styles.smsButtonDisabled
                ]}
                onPress={sendSmsCode}
                disabled={smsCountdown > 0 || !phone || isLoading}
              >
                <Text style={styles.smsButtonText}>
                  {smsCountdown > 0 ? `${smsCountdown}s` : '获取验证码'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* 短信验证码输入 */}
          {smsSent && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>验证码</Text>
              <TextInput
                style={styles.input}
                placeholder="请输入6位验证码"
                placeholderTextColor="#999"
                keyboardType="number-pad"
                value={smsCode}
                onChangeText={setSmsCode}
                maxLength={6}
              />
            </View>
          )}

          {/* 密码输入 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>密码</Text>
            <TextInput
              style={styles.input}
              placeholder="请设置登录密码"
              placeholderTextColor="#999"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              maxLength={20}
              keyboardType="default"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="none"
              autoComplete="off"
              passwordRules="minlength: 6; required: lower; required: digit;"
            />
            <Text style={styles.inputHint}>密码至少6位字符</Text>
          </View>

          {/* 确认密码输入 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>确认密码</Text>
            <TextInput
              style={styles.input}
              placeholder="请再次输入密码"
              placeholderTextColor="#999"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              maxLength={20}
              keyboardType="default"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="none"
              autoComplete="off"
              passwordRules="minlength: 6; required: lower; required: digit;"
            />
          </View>

          {/* 注册按钮 */}
          <TouchableOpacity
            style={[
              styles.registerButton,
              isLoading && styles.buttonDisabled
            ]}
            onPress={handleRegister}
            disabled={isLoading}
          >
            <Text style={styles.registerButtonText}>
              {isLoading ? '注册中...' : '注册'}
            </Text>
          </TouchableOpacity>

          {/* 登录链接 */}
          <View style={styles.loginLinkContainer}>
            <Text style={styles.loginLinkText}>已有账户？</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>立即登录</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#F8F9FA',
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  phoneInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#F8F9FA',
    marginRight: 12,
  },
  smsButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  smsButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  smsButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  inputHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  registerButton: {
    backgroundColor: '#007AFF',
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  registerButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  loginLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  loginLinkText: {
    fontSize: 14,
    color: '#666',
  },
  loginLink: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
    marginLeft: 4,
  },
});
