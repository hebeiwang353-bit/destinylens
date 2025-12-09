/**
 * AI算命 - React Native应用主入口
 * 基于传统八字命理学的智能分析应用
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';

// 导入屏幕组件
import SplashScreen from '@/screens/SplashScreen';
import LoginScreen from '@/screens/LoginScreen';
import RegisterScreen from '@/screens/RegisterScreen';
import HomeScreen from '@/screens/HomeScreen';
import MingpanScreen from '@/screens/MingpanScreen';
import AnalysisScreen from '@/screens/AnalysisScreen';
import ChatScreen from '@/screens/ChatScreen';
import ProfileScreen from '@/screens/ProfileScreen';
import VipScreen from '@/screens/VipScreen';
import HistoryScreen from '@/screens/HistoryScreen';

// 导入类型定义
import { RootStackParamList } from '@/types';

// 创建导航器
const Stack = createStackNavigator<RootStackParamList>();

/**
 * 主应用组件
 */
function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Splash"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#6B46C1',
            },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            headerTitleAlign: 'center',
          }}
        >
          {/* 启动屏 */}
          <Stack.Screen 
            name="Splash" 
            component={SplashScreen}
            options={{ headerShown: false }}
          />
          
          {/* 认证相关屏幕 */}
          <Stack.Screen 
            name="Login" 
            component={LoginScreen}
            options={{ 
              title: '登录',
              headerShown: false
            }}
          />
          
          <Stack.Screen 
            name="Register" 
            component={RegisterScreen}
            options={{ 
              title: '注册',
              headerShown: false
            }}
          />

          {/* 主应用屏幕 */}
          <Stack.Screen 
            name="Home" 
            component={HomeScreen}
            options={{ 
              title: 'AI算命',
              headerLeft: () => null, // 隐藏返回按钮
            }}
          />
          
          <Stack.Screen 
            name="Mingpan" 
            component={MingpanScreen}
            options={{ title: '命盘详情' }}
          />
          
          <Stack.Screen 
            name="Analysis" 
            component={AnalysisScreen}
            options={{ title: 'AI分析' }}
          />
          
          <Stack.Screen 
            name="Chat" 
            component={ChatScreen}
            options={{ title: 'AI咨询' }}
          />
          
          <Stack.Screen 
            name="Profile" 
            component={ProfileScreen}
            options={{ title: '个人中心' }}
          />
          
          <Stack.Screen 
            name="Vip" 
            component={VipScreen}
            options={{ title: 'VIP会员' }}
          />
          
          <Stack.Screen 
            name="History" 
            component={HistoryScreen}
            options={{ title: '历史记录' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default App;