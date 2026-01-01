import * as SecureStore from 'expo-secure-store';
import { Printer, PrinterConstants } from 'react-native-esc-pos-printer';

export const printBill = async (cart: any[], total: number) => {
  const ipAddress = await SecureStore.getItemAsync('printer_ip');
  
  if (!ipAddress) {
    throw new Error("Chưa cấu hình IP máy in trong cài đặt!");
  }

  const printerInstance = new Printer({
    target: `TCP:${ipAddress}`,
    deviceName: 'Binbrew Printer',
  });

  return await printerInstance.addQueueTask(async () => {
    await Printer.tryToConnectUntil(
      printerInstance,
      (status) => status.online.statusCode === PrinterConstants.TRUE
    );

    // Nội dung in
    await printerInstance.addTextAlign(PrinterConstants.ALIGN_CENTER);
    await printerInstance.addTextSize({ width: 2, height: 2 });
    await printerInstance.addText('BINBREW COFFEE\n');
    await printerInstance.addTextSize({ width: 1, height: 1 });
    await printerInstance.addText('--------------------------------\n');
    
    await printerInstance.addTextAlign(PrinterConstants.ALIGN_LEFT);
    cart.forEach(async item => {
      const line = `${item.name} x${item.quantity}`;
      const price = `${new Intl.NumberFormat('vi-VN').format(item.price * item.quantity)}`;
      await printerInstance.addText(`${line.padEnd(20)}${price.padStart(12)}\n`);
    });

    await printerInstance.addText('--------------------------------\n');
    await printerInstance.addTextAlign(PrinterConstants.ALIGN_RIGHT);
    await printerInstance.addText(`TONG CONG: ${new Intl.NumberFormat('vi-VN').format(total)} d\n`);
    
    await printerInstance.addFeedLine(3);
    await printerInstance.addCut();

    const res = await printerInstance.sendData();
    await printerInstance.disconnect();
    return res;
  });
};