import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

// 导入屏幕组件
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import MingpanScreen from '../screens/MingpanScreen';
import AnalysisScreen from '../screens/AnalysisScreen';
import ChatScreen from '../screens/ChatScreen';
import ProfileScreen from '../screens/ProfileScreen';
import VipScreen from '../screens/VipScreen';
import HistoryScreen from '../screens/HistoryScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * 应用导航器组件
 * 管理所有屏幕的路由和导航
 */
export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#F5F5F5',
          },
          headerTintColor: '#333',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          headerShadowVisible: false,
        }}
      >
        {/* 启动屏幕 */}
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
          options={{ headerShown: false }}
        />

        {/* 认证屏幕 */}
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ 
            title: '登录',
            headerBackTitle: '返回',
          }}
        />
        
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{ 
            title: '注册',
            headerBackTitle: '返回',
          }}
        />

        {/* 主应用屏幕 */}
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ 
            title: 'DestinyLens',
            headerBackTitle: '返回',
          }}
        />

        <Stack.Screen
          name="Mingpan"
          component={MingpanScreen}
          options={{ 
            title: '命盘详情',
            headerBackTitle: '返回',
          }}
        />

        <Stack.Screen
          name="Analysis"
          component={AnalysisScreen}
          options={{ 
            title: 'AI分析',
            headerBackTitle: '返回',
          }}
        />

        <Stack.Screen
          name="Chat"
          component={ChatScreen}
          options={{ 
            title: 'AI对话',
            headerBackTitle: '返回',
          }}
        />

        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{ 
            title: '个人中心',
            headerBackTitle: '返回',
          }}
        />

        <Stack.Screen
          name="Vip"
          component={VipScreen}
          options={{ 
            title: 'VIP会员',
            headerBackTitle: '返回',
          }}
        />

        <Stack.Screen
          name="History"
          component={HistoryScreen}
          options={{ 
            title: '历史记录',
            headerBackTitle: '返回',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
