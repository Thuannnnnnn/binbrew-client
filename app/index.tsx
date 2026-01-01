import React, { useEffect, useState, useCallback } from 'react';
import { View, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { Calendar, Coffee, ClipboardList,
  Wallet, TrendingUp, Plus,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

import { getTodayStats, getAllTimeStats } from '@/app/src/api/dashboard';
import { authStorage } from '@/lib/auth-storage';
import { login } from './src/api/login';

interface DashboardData {
  revenue: number;
  orders: number;
  cups: number;
  targetProgress: number;
  recentTransactions: Array<{
    id: string;
    customer: string;
    amount: number;
    time: string;
    status: string;
  }>;
}

interface StatCardProps {
  title: string;
  value: string | number;
  subValue: string;
  icon: React.ElementType;
}

// --- Sub-components ---
const StatCard: React.FC<StatCardProps> = ({ title, value, subValue, icon: Icon }) => (
  <Card className="flex-1 bg-zinc-900 border-zinc-800 p-4 m-1">
    <View className="w-10 h-10 bg-zinc-800 rounded-xl items-center justify-center mb-3">
      <Icon size={20} color="#a1a1aa" />
    </View>
    <Text className="text-zinc-400 text-xs mb-1">{title}</Text>
    <Text className="text-zinc-50 text-2xl font-bold">{value}</Text>
    <Text className="text-zinc-500 text-[10px]">{subValue}</Text>
  </Card>
);

const DashboardScreen = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'today' | 'all'>('today');
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Hàm lấy dữ liệu từ API NestJS
  const loadDashboardData = useCallback(async () => {
    try {
      const response = await login('thuan', '12345');
      const token = response.access_token;
      if (!token) {
        router.replace('/(auth)/login');
        return;
      }

      const result = activeTab === 'today' 
        ? await getTodayStats(token) 
        : await getAllTimeStats(token);

      // Map dữ liệu từ API vào state (Backend trả về today/allTime tùy hàm)
      const stats = result.today || result.allTime;
      setData({
        revenue: stats.revenue,
        orders: stats.orders,
        cups: stats.cups,
        targetProgress: stats.targetProgress || 75,
        recentTransactions: result.recentTransactions || [],
      });
    } catch (error) {
      console.error('Lỗi load dashboard:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [activeTab, router]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadDashboardData();
  };

  // Helper format tiền tệ VNĐ
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('vi-VN').format(val);

  if (isLoading && !isRefreshing) {
    return (
      <View className="flex-1 bg-black justify-center items-center">
        <ActivityIndicator size="large" color="#ffffff" />
        <Text className="text-zinc-500 mt-4">Đang tải dữ liệu Binbrew...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <ScrollView 
        className="flex-1 px-4 pt-12" 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor="#fff" />
        }
      >
        <View className="mb-6">
          <Text className="text-zinc-50 text-3xl font-bold mb-1">Thống Kê</Text>
          <View className="flex-row justify-between items-center">
            <Text className="text-zinc-500">
              {activeTab === 'today' ? 'Hôm nay, ' + new Date().toLocaleDateString('vi-VN') : 'Toàn thời gian'}
            </Text>
            <Button variant="outline" size="sm" className="bg-zinc-900 border-zinc-800 h-9 flex-row gap-2">
              <Calendar size={16} color="white" />
              <Text className="text-white text-xs">Lọc ngày</Text>
            </Button>
          </View>
        </View>

        {/* Custom Segmented Tabs */}
        <View className="flex-row bg-zinc-900 p-1 rounded-2xl mb-6">
          <TouchableOpacity 
            onPress={() => setActiveTab('all')}
            className={`flex-1 py-3 items-center rounded-xl ${activeTab === 'all' ? 'bg-white' : ''}`}
          >
            <Text className={`font-bold ${activeTab === 'all' ? 'text-black' : 'text-zinc-400'}`}>Toàn Bộ</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => setActiveTab('today')}
            className={`flex-1 py-3 items-center rounded-xl ${activeTab === 'today' ? 'bg-white' : ''}`}
          >
            <Text className={`font-bold ${activeTab === 'today' ? 'text-black' : 'text-zinc-400'}`}>Ca Của Tôi</Text>
          </TouchableOpacity>
        </View>

        {/* Main Stats */}
        {data && (
          <>
            <Card className="bg-zinc-900 border-zinc-800 mb-4 p-5">
              <View className="flex-row justify-between items-start mb-2">
                <Text className="text-zinc-400">Tổng Doanh Thu</Text>
                <View className="bg-zinc-800 px-2 py-1 rounded-full flex-row items-center gap-1">
                  <TrendingUp size={12} color="#4ade80" />
                  <Text className="text-green-400 text-[10px] font-bold">+12.5%</Text>
                </View>
              </View>
              <View className="flex-row items-baseline gap-1 mb-4">
                <Text className="text-zinc-50 text-4xl font-bold">{formatCurrency(data.revenue)}</Text>
                <Text className="text-zinc-50 text-xl">đ</Text>
              </View>
              <Progress value={data.targetProgress} className="h-2 bg-zinc-800" />
              <Text className="text-zinc-500 text-xs mt-2 text-right">{data.targetProgress}% Mục tiêu</Text>
            </Card>

            <View className="flex-row mb-2">
              <StatCard title="Số Ly Bán" value={data.cups} subValue="ly cà phê" icon={Coffee} />
              <StatCard title="Đơn Hàng" value={data.orders} subValue="đã thanh toán" icon={ClipboardList} />
            </View>
            <View className="flex-row mb-6">
              <StatCard title="TB Đơn" value={formatCurrency(data.orders > 0 ? Math.round(data.revenue / data.orders) : 0)} subValue="VND" icon={TrendingUp} />
              <StatCard title="Tiền Mặt" value="100%" subValue="Tại quán" icon={Wallet} />
            </View>

            {/* Transactions */}
            <View className="mb-20">
              <View className="flex-row justify-between items-center mb-4">
                <Text className="text-zinc-50 font-bold text-xl">Giao Dịch Gần Đây</Text>
                <TouchableOpacity><Text className="text-zinc-400 text-xs underline">Xem Tất Cả</Text></TouchableOpacity>
              </View>
              
              {data.recentTransactions.map((item) => (
                <View key={item.id} className="flex-row items-center bg-zinc-900/50 p-4 rounded-2xl mb-3 border border-zinc-800">
                  <View className="w-12 h-12 bg-zinc-800 rounded-xl items-center justify-center mr-4">
                    <Coffee size={24} color="#71717a" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-zinc-50 font-bold">Đơn #{item.id.slice(-4)}</Text>
                    <Text className="text-zinc-500 text-xs">
                      {new Date(item.time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} • {item.customer}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-zinc-50 font-bold">{formatCurrency(item.amount)}đ</Text>
                    <View className="bg-zinc-800 px-2 py-0.5 rounded-full mt-1">
                      <Text className="text-zinc-400 text-[10px]">{item.status}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {/* Floating Button */}
      {/* <View className="absolute bottom-8 left-0 right-0 items-center">
        <TouchableOpacity 
          activeOpacity={0.8}
          className="w-16 h-16 bg-white rounded-full items-center justify-center shadow-2xl shadow-white/20 border-[6px] border-black"
        >
          <Plus size={32} color="black" />
        </TouchableOpacity>
      </View> */}
    </View>
  );
};

export default DashboardScreen;