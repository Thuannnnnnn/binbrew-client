import React, { useState, useEffect } from 'react';
import { 
  View, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  ActivityIndicator, 
  Modal, 
  Pressable, 
  Alert 
} from 'react-native';
import { 
  X, 
  Coffee, 
  Plus, 
  Minus, 
  Printer, 
  ArrowRight, 
  NotebookPen, 
  User, 
  ShoppingCart, 
  ChevronRight 
} from 'lucide-react-native';
import { useRouter } from 'expo-router';

// UI Components
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

// API & Utilities
import { fetchAllProducts, Product } from '../src/api/product';
import { printViaTcpSocket } from '../src/utils/printer'; // Đảm bảo đường dẫn đúng

interface CartItem extends Product {
  quantity: number;
}

const CreateOrderScreen = () => {
  const router = useRouter();
  
  // --- States ---
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [discount, setDiscount] = useState('0');
  const [note, setNote] = useState('');

  // --- Effect: Load sản phẩm từ API ---
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setIsLoading(true);
      const data = await fetchAllProducts();
      setAllProducts(data);
    } catch (error) {
      console.error("Lỗi fetch products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Logic Giỏ hàng (Sử dụng productID) ---
  const addToCart = (product: Product) => {
    setCart(prev => {
      const exist = prev.find(item => item.productID === product.productID);
      if (exist) {
        return prev.map(item => 
          item.productID === product.productID ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsModalVisible(false);
  };

  const updateQuantity = (productID: string, delta: number) => {
    setCart(prev => 
      prev.map(item => {
        if (item.productID === productID) {
          return { ...item, quantity: Math.max(0, item.quantity + delta) };
        }
        return item;
      }).filter(item => item.quantity > 0)
    );
  };

  // --- Tính toán đơn hàng ---
  const subTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountVal = parseInt(discount) || 0;
  const finalTotal = Math.max(0, subTotal - discountVal);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN').format(amount);
  };

  // --- Logic In ấn (Sử dụng Socket TCP thuần giống NestJS) ---
  const handlePrintBill = async () => {
    if (cart.length === 0 || isPrinting) return;

    setIsPrinting(true);
    try {
      // Gọi hàm in socket thuần từ utils
      await printViaTcpSocket(cart, finalTotal);
      Alert.alert("Thành công", "Đã gửi hóa đơn đến máy in.");
    } catch (error) {
      console.error("Lỗi in ấn:", error);
      Alert.alert("Lỗi kết nối", "Không thể in. Vui lòng kiểm tra IP máy in trong Cài đặt.");
    } finally {
      // Đợi một khoảng ngắn để reset UI
      setTimeout(() => setIsPrinting(false), 500);
    }
  };

  // --- Logic Thanh toán (Handle Order) ---
  const handleCheckout = async () => {
    const orderData = {
      items: cart.map(i => ({ productID: i.productID, quantity: i.quantity })),
      total: finalTotal,
      note: note,
    };
    console.log("Dữ liệu thanh toán gửi NestJS:", orderData);
    // Thuận thực hiện gọi API POST tại đây
  };

  return (
    <View className="flex-1 bg-black">
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 pt-14 pb-4 border-b border-zinc-900">
        <TouchableOpacity onPress={() => router.back()}>
          <X size={24} color="white" />
        </TouchableOpacity>
        <Text className="text-white font-bold text-lg">Tạo Hóa Đơn</Text>
        <TouchableOpacity><Text className="text-zinc-400 font-medium">Lưu tạm</Text></TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>
        {/* Chọn khách hàng */}
        <TouchableOpacity className="flex-row items-center bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800 mb-6">
          <View className="w-10 h-10 bg-zinc-800 rounded-full items-center justify-center mr-3">
            <User size={20} color="#a1a1aa" />
          </View>
          <View className="flex-1">
            <Text className="text-zinc-50 font-bold">Khách lẻ</Text>
            <Text className="text-zinc-500 text-xs">Bảng giá chung</Text>
          </View>
          <ChevronRight size={20} color="#52525b" />
        </TouchableOpacity>

        {/* Danh sách món chọn */}
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-zinc-500 font-bold text-xs uppercase tracking-widest">
            Món đã chọn ({cart.length})
          </Text>
        </View>

        {cart.length === 0 ? (
          <View className="py-12 items-center bg-zinc-900/20 rounded-3xl border border-dashed border-zinc-800 mb-6">
            <ShoppingCart size={40} color="#27272a" />
            <Text className="text-zinc-600 mt-2 font-medium">Giỏ hàng trống</Text>
          </View>
        ) : (
          cart.map((item) => (
            <Card key={item.productID} className="bg-zinc-900/50 border-zinc-800 p-4 mb-3">
              <View className="flex-row items-center">
                <View className="flex-1">
                  <Text className="text-zinc-50 font-bold text-base">{item.name}</Text>
                  <Text className="text-zinc-50 font-bold mt-1">
                    {formatCurrency(item.price * item.quantity)} đ
                  </Text>
                </View>
                <View className="flex-row items-center bg-zinc-800 rounded-lg p-1">
                  <TouchableOpacity onPress={() => updateQuantity(item.productID, -1)} className="p-2">
                    <Minus size={16} color="white" />
                  </TouchableOpacity>
                  <Text className="text-white font-bold px-4">{item.quantity}</Text>
                  <TouchableOpacity onPress={() => updateQuantity(item.productID, 1)} className="p-2">
                    <Plus size={16} color="white" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        )}

        {/* Nút Thêm món - Mở Bottom Sheet */}
        <TouchableOpacity 
          onPress={() => setIsModalVisible(true)}
          className="flex-row items-center justify-center border border-dashed border-zinc-700 p-4 rounded-2xl mb-6 bg-zinc-900/10"
        >
          <Plus size={20} color="#a1a1aa" />
          <Text className="text-zinc-400 font-medium ml-2">Thêm món</Text>
        </TouchableOpacity>

        {/* Chi tiết thanh toán */}
        <View className="bg-zinc-900/30 p-4 rounded-2xl border border-zinc-900 mb-28">
          <View className="flex-row justify-between mb-4">
            <Text className="text-zinc-500">Tiền hàng</Text>
            <Text className="text-zinc-50 font-bold">{formatCurrency(subTotal)} đ</Text>
          </View>
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-zinc-500">Giảm giá trực tiếp</Text>
            <TextInput 
              className="bg-zinc-900 border border-zinc-800 text-zinc-50 px-3 py-1 rounded-lg w-24 text-right"
              value={discount}
              onChangeText={setDiscount}
              keyboardType="numeric"
            />
          </View>
          <Separator className="bg-zinc-800 my-4" />
          <View className="flex-row items-center bg-zinc-900 border border-zinc-800 p-3 rounded-xl">
            <NotebookPen size={18} color="#71717a" />
            <TextInput 
              placeholder="Ghi chú đơn hàng..." 
              placeholderTextColor="#52525b" 
              className="text-zinc-50 ml-3 flex-1"
              value={note}
              onChangeText={setNote}
            />
          </View>
        </View>
      </ScrollView>

      {/* Footer cố định */}
      <View className="bg-zinc-950 border-t border-zinc-900 px-4 pt-4 pb-10">
        <View className="flex-row justify-between items-end mb-4">
          <Text className="text-zinc-500">Tổng cộng</Text>
          <Text className="text-zinc-50 text-3xl font-bold">{formatCurrency(finalTotal)} đ</Text>
        </View>
        <View className="flex-row gap-x-3">
          <Button 
            onPress={handlePrintBill} 
            disabled={isPrinting || cart.length === 0}
            variant="outline" 
            className="flex-1 bg-zinc-900 border-zinc-800 h-14"
          >
            {isPrinting ? <ActivityIndicator color="white" /> : <Printer size={20} color="white" />}
            <Text className="text-white font-bold ml-2">In</Text>
          </Button>
          <Button 
            onPress={handleCheckout}
            className="flex-[2] bg-white h-14 flex-row justify-center items-center rounded-xl"
            disabled={cart.length === 0}
          >
            <Text className="text-black font-bold text-lg mr-2">Thanh toán</Text>
            <ArrowRight size={20} color="black" />
          </Button>
        </View>
      </View>

      {/* MODAL: Danh sách sản phẩm (Bottom Sheet) */}
      <Modal animationType="slide" transparent visible={isModalVisible} onRequestClose={() => setIsModalVisible(false)}>
        <View className="flex-1 justify-end bg-black/70">
          <Pressable className="flex-1" onPress={() => setIsModalVisible(false)} />
          <View className="bg-zinc-900 rounded-t-[32px] h-[75%] p-6">
            <View className="w-12 h-1.5 bg-zinc-800 rounded-full self-center mb-6" />
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-white text-xl font-bold">Thực đơn Binbrew</Text>
              <TouchableOpacity onPress={() => setIsModalVisible(false)} className="bg-zinc-800 p-2 rounded-full">
                <X size={20} color="white" />
              </TouchableOpacity>
            </View>

            {isLoading ? <ActivityIndicator color="white" /> : (
              <ScrollView showsVerticalScrollIndicator={false}>
                {allProducts.map((p) => (
                  <TouchableOpacity 
                    key={p.productID} 
                    onPress={() => addToCart(p)} 
                    className="flex-row items-center py-4 border-b border-zinc-800/50"
                  >
                    <View className="w-14 h-14 bg-zinc-800 rounded-2xl items-center justify-center mr-4">
                      <Coffee size={24} color="#D4D4D8" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-white font-bold text-base">{p.name}</Text>
                      <Text className="text-zinc-500 text-sm mt-1">{formatCurrency(p.price)} đ</Text>
                    </View>
                    <View className="bg-zinc-800 p-2 rounded-xl">
                      <Plus size={20} color="white" />
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default CreateOrderScreen;