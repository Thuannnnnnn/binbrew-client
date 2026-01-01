import React, { useState, useEffect } from 'react';
import { View, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Printer as PrinterIcon, Save, ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { Text } from '@/components/ui/text';
import { Card } from '@/components/ui/card';

const SettingsScreen = () => {
  const router = useRouter();
  const [ipAddress, setIpAddress] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Load IP cũ lên nếu có
    SecureStore.getItemAsync('printer_ip').then(val => {
      if (val) setIpAddress(val);
    });
  }, []);

  const handleSave = async () => {
    if (!ipAddress.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập IP máy in");
      return;
    }
    setIsSaving(true);
    try {
      // Lưu IP vào bộ nhớ máy
      await SecureStore.setItemAsync('printer_ip', ipAddress.trim());
      Alert.alert("Thành công", "Đã lưu cấu hình máy in!");
    } catch (e) {
      Alert.alert("Lỗi", "Không thể lưu");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-black p-6 pt-16">
      <TouchableOpacity onPress={() => router.back()} className="mb-6">
        <ArrowLeft size={24} color="white" />
      </TouchableOpacity>
      
      <Text className="text-white text-3xl font-bold mb-8">Cài đặt máy in</Text>

      <Card className="bg-zinc-900/50 border-zinc-800 p-6">
        <View className="flex-row items-center mb-6">
          <PrinterIcon size={24} color="#a1a1aa" />
          <Text className="text-zinc-50 ml-3 font-bold">Máy in hóa đơn (Port 9100)</Text>
        </View>

        <TextInput
          className="bg-zinc-900 border border-zinc-800 text-white px-4 py-4 rounded-2xl mb-6 font-bold text-lg"
          placeholder="Ví dụ: 192.168.1.100"
          placeholderTextColor="#3f3f46"
          value={ipAddress}
          onChangeText={setIpAddress}
          keyboardType="numeric"
        />

        <TouchableOpacity 
          onPress={handleSave}
          className="bg-white h-14 rounded-2xl flex-row items-center justify-center"
        >
          {isSaving ? <ActivityIndicator color="black" /> : <Text className="text-black font-bold">Lưu IP Máy In</Text>}
        </TouchableOpacity>
      </Card>
    </View>
  );
};

export default SettingsScreen;