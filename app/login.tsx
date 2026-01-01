import * as React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { ChevronRight, Github, Lock, Mail } from 'lucide-react-native';

// Import các UI components từ thư mục reusables của bạn
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { authStorage } from '@/lib/auth-storage';
import { useRouter } from 'expo-router';
import { login } from './src/api/login';
const LoginScreen: React.FC = () => {
  const [email, setEmail] = React.useState<string>('');
  const [password, setPassword] = React.useState<string>('');
const router = useRouter();
const handleLogin = async () => {
  try {
    const response = await login(email, password);
    await authStorage.saveToken(response.access_token);
    // router.navigate('index');

  } catch (error) {
    console.log('Login failed', error);
  }
};

  return (
    <View className="flex-1 justify-center p-6 bg-zinc-950">
      <Card className="w-full `max-w-sm p-4 bg-zinc-900 border-zinc-800">
        <CardHeader className="items-center pb-8">
          <View className="w-12 h-12 bg-primary rounded-full items-center justify-center mb-4">
             <Lock size={24} color="black" />
          </View>
          <CardTitle className="text-2xl text-zinc-50 font-bold">Chào mừng trở lại</CardTitle>
          <CardDescription className="text-zinc-400">
            Nhập thông tin của bạn để truy cập hệ thống
          </CardDescription>
        </CardHeader>

        <CardContent className="gap-y-4">
          {/* Email Field */}
          <View className="gap-y-2">
            <Label nativeID="email-label" className="text-zinc-300">Email</Label>
            <View className="relative">
              <Input
                placeholder="email@example.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                className="bg-zinc-800 border-zinc-700 text-zinc-100 pl-10"
              />
              <View className="absolute left-3 top-3">
                <Mail size={18} color="#71717a" />
              </View>
            </View>
          </View>

          {/* Password Field */}
          <View className="gap-y-2">
            <View className="flex-row justify-between items-center">
              <Label nativeID="password-label" className="text-zinc-300">Mật khẩu</Label>
              <TouchableOpacity>
                <Text className="text-xs text-primary font-medium">Quên mật khẩu?</Text>
              </TouchableOpacity>
            </View>
            <Input
              secureTextEntry
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              className="bg-zinc-800 border-zinc-700 text-zinc-100"
            />
          </View>
        </CardContent>

        <CardFooter className="flex-col gap-y-4 pt-6">
          <Button 
            onPress={handleLogin}
            className="w-full bg-zinc-50 active:bg-zinc-200"
          >
            <Text className="text-zinc-950 font-semibold">Đăng nhập</Text>
            <ChevronRight size={18} color="black" />
          </Button>

          <View className="flex-row items-center w-full gap-x-2">
            <View className="h-[1px] flex-1 bg-zinc-800" />
            <Text className="text-zinc-500 text-xs uppercase">Hoặc tiếp tục với</Text>
            <View className="h-[1px] flex-1 bg-zinc-800" />
          </View>

          <Button variant="outline" className="w-full border-zinc-800 bg-transparent h-12">
            <Github size={20} color="white" />
            <Text className="text-zinc-100 ml-2">GitHub</Text>
          </Button>

          <View className="flex-row justify-center mt-2">
            <Text className="text-zinc-400">Chưa có tài khoản? </Text>
            <TouchableOpacity>
              <Text className="text-primary font-bold">Đăng ký ngay</Text>
            </TouchableOpacity>
          </View>
        </CardFooter>
      </Card>
    </View>
  );
};

export default LoginScreen;