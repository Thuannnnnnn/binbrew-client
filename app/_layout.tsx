import React from 'react';
import { Tabs } from 'expo-router';
import { View, TouchableOpacity, Platform } from 'react-native';
import { Home, Plus, Settings } from 'lucide-react-native';
import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import "../global.css";
/**
 * Component nút "+" nhô cao ở giữa cho dự án Binbrew
 */
const CustomTabBarButton: React.FC<BottomTabBarButtonProps> = ({ children, onPress }) => (
  <TouchableOpacity
    activeOpacity={0.9}
    onPress={onPress}
    style={{
      top: -25, // Đẩy nút lên cao
      justifyContent: 'center',
      alignItems: 'center',
    }}
  >
    <View className="w-16 h-16 bg-white rounded-full items-center justify-center shadow-2xl shadow-white/30 border-[6px] border-black">
      {children}
    </View>
  </TouchableOpacity>
);

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: '#ffffff',
        tabBarInactiveTintColor: '#71717a', // zinc-500
        tabBarStyle: {
          backgroundColor: '#000000',
          borderTopWidth: 1,
          borderTopColor: '#27272a', // zinc-800
          height: Platform.OS === 'ios' ? 88 : 65,
          paddingBottom: Platform.OS === 'ios' ? 30 : 10,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '500',
          marginTop: 4,
        },
      }}
    >
      {/* 1. Trang Chủ */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Trang Chủ',
          tabBarIcon: ({ color }) => <Home size={24} color={color} />,
        }}
      />
      
      {/* 2. Nút Tạo Đơn (Ở giữa) */}
      <Tabs.Screen
        name="(order)/createOrder"
        options={{
          title: 'Tạo Đơn',
          tabBarIcon: () => <Plus size={32} color="black" />, // Icon hiển thị bên trong nút trắng
          tabBarButton: (props) => (
            <CustomTabBarButton {...props}>
              <Plus size={32} color="black" />
            </CustomTabBarButton>
          ),
        }}
      />

      {/* 3. Cài Đặt */}
      <Tabs.Screen
        name="(setting)/setting"
        options={{
          title: 'Cài Đặt',
          tabBarIcon: ({ color }) => <Settings size={24} color={color} />,
        }}
      />

      {/* Ẩn các trang khác nếu có trong thư mục app/(main) */}
      <Tabs.Screen
        name="login" // Thay bằng tên file bạn muốn ẩn
        options={{
          href: null, // Thuộc tính này sẽ ẩn page khỏi Footer
        }}
      />
    </Tabs>
  );
}