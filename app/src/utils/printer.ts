import TcpSocket from 'react-native-tcp-socket';
import * as SecureStore from 'expo-secure-store';
import { Buffer } from 'buffer';

/**
 * Hàm hỗ trợ loại bỏ dấu tiếng Việt để in không lỗi font
 */
const removeAccents = (str: string) => {
  return str.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D');
};

/**
 * Hàm căn lề cột cho bảng (Tổng 32 ký tự cho giấy 58mm)
 * STT(3) | Ten(12) | SL(4) | Gia(13)
 */
const formatRow = (stt: string, name: string, qty: string, price: string) => {
  const col1 = stt.padEnd(3);
  const col2 = removeAccents(name).substring(0, 11).padEnd(12);
  const col3 = qty.padStart(4);
  const col4 = price.padStart(13);
  return `${col1}${col2}${col3}${col4}\n`;
};

export const printViaTcpSocket = async (cart: any[], total: number) => {
  return new Promise(async (resolve, reject) => {
    try {
      const savedIp = await SecureStore.getItemAsync('printer_ip');
      const ip = savedIp || process.env.EXPO_PUBLIC_PRINTER_IP;
      const port = 9100;

      const client = TcpSocket.createConnection({ port, host: ip, reuseAddress: true }, () => {
        let commands = [];
        
        // 1. Khoi tao may in
        commands.push(0x1B, 0x40);

        // 2. LOGO & TEN QUAN (Can giua)
        commands.push(0x1B, 0x61, 0x01); 
        commands.push(...Buffer.from('*** [LOGO QUAN] ***\n')); 
        
        commands.push(0x1D, 0x21, 0x11); // Chu to
        commands.push(...Buffer.from('BINBREW COFFEE\n'));
        
        commands.push(0x1D, 0x21, 0x00); // Ve chu thuong
        commands.push(...Buffer.from('Dia chi: [DIA CHI QUAN CUA BAN]\n'));
        commands.push(...Buffer.from('SDT: [SO DIEN THOAI CUA BAN]\n'));
        commands.push(...Buffer.from('--------------------------------\n'));

        // 3. TIEU DE BANG (STT | Ten | SL | Gia)
        commands.push(0x1B, 0x61, 0x00); // Can trai
        commands.push(0x1B, 0x45, 0x01); // In dam tieu de
        commands.push(...Buffer.from(formatRow('ST', 'Ten mon', 'SL', 'Thanh tien')));
        commands.push(0x1B, 0x45, 0x00); // Tat in dam
        commands.push(...Buffer.from('--------------------------------\n'));

        // 4. NOI DUNG BANG (Duyet gio hang)
        cart.forEach((item, index) => {
          const stt = (index + 1).toString();
          const name = item.name;
          const qty = item.quantity.toString();
          const price = new Intl.NumberFormat('vi-VN').format(item.price * item.quantity);
          
          commands.push(...Buffer.from(formatRow(stt, name, qty, price)));
        });

        commands.push(...Buffer.from('--------------------------------\n'));

        // 5. TONG BILL (Can phai)
        commands.push(0x1B, 0x61, 0x02); 
        commands.push(...Buffer.from('Tong cong: '));
        commands.push(0x1B, 0x45, 0x01); // In dam tong tien
        commands.push(...Buffer.from(`${new Intl.NumberFormat('vi-VN').format(total)} VND\n`));
        commands.push(0x1B, 0x45, 0x00);

        // 6. THONG TIN WIFI & LOI CAM ON (Can giua)
        commands.push(0x1B, 0x61, 0x01); 
        commands.push(...Buffer.from('\n[THONG TIN WIFI]\n'));
        commands.push(...Buffer.from('Wifi: [TEN WIFI CUA QUAN]\n'));
        commands.push(...Buffer.from('Pass: [MAT KHAU WIFI]\n'));
        
        commands.push(...Buffer.from('\n'));
        commands.push(0x1B, 0x45, 0x01); // In dam loi cam on
        commands.push(...Buffer.from('Bin Cam On\n'));
        commands.push(0x1B, 0x45, 0x00);
        commands.push(...Buffer.from('Hen gap lai quy khach!\n'));

        // 7. Day giay va Cat
        commands.push(0x0A, 0x0A, 0x0A, 0x0A, 0x0A);
        commands.push(0x1D, 0x56, 0x42, 0x00);

        // Gui va dong socket NGAY LAP TUC
        client.write(Buffer.from(commands));
        client.destroy(); 
        resolve(true);
      });

      client.on('error', (error) => {
        client.destroy();
        reject(error);
      });

    } catch (err) {
      reject(err);
    }
  });
};