import { z } from "zod";

// Payment Validation Schema
export const paymentSchema = z.object({
  cardHolder: z
    .string()
    .trim()
    .min(3, { message: "Kart sahibi adı en az 3 karakter olmalıdır" })
    .max(100, { message: "Kart sahibi adı çok uzun" })
    .regex(/^[a-zA-ZğüşıöçĞÜŞİÖÇ\s]+$/, { message: "Kart sahibi adı sadece harf içerebilir" }),
  cardNumber: z
    .string()
    .trim()
    .refine((val) => {
      const cleanNumber = val.replace(/\s/g, '');
      return cleanNumber.length === 16 && /^\d+$/.test(cleanNumber);
    }, { message: "Geçerli bir kart numarası giriniz (16 hane)" }),
  expiryDate: z
    .string()
    .trim()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, { message: "Geçerli bir son kullanma tarihi giriniz (AA/YY)" })
    .refine((val) => {
      const [month, year] = val.split('/');
      const expiry = new Date(2000 + parseInt(year), parseInt(month) - 1);
      return expiry > new Date();
    }, { message: "Kart süresi dolmuş" }),
  cvv: z
    .string()
    .trim()
    .regex(/^\d{3}$/, { message: "CVV 3 haneli olmalıdır" }),
  paymentMethod: z.enum(["credit-card"], {
    message: "Geçerli bir ödeme yöntemi seçiniz"
  })
});

export type PaymentFormData = z.infer<typeof paymentSchema>;
