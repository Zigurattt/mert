import { z } from "zod";

// Sign In Validation Schema
export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { message: "E-posta adresi gereklidir" })
    .email({ message: "Geçerli bir e-posta adresi giriniz" })
    .max(255, { message: "E-posta adresi çok uzun" }),
  password: z
    .string()
    .min(8, { message: "Şifre en az 8 karakter olmalıdır" })
    .max(100, { message: "Şifre çok uzun" })
});

// Sign Up Validation Schema
export const signUpSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { message: "E-posta adresi gereklidir" })
    .email({ message: "Geçerli bir e-posta adresi giriniz" })
    .max(255, { message: "E-posta adresi çok uzun" }),
  password: z
    .string()
    .min(8, { message: "Şifre en az 8 karakter olmalıdır" })
    .max(100, { message: "Şifre çok uzun" })
    .regex(/[A-Z]/, { message: "Şifre en az bir büyük harf içermelidir" })
    .regex(/[a-z]/, { message: "Şifre en az bir küçük harf içermelidir" })
    .regex(/[0-9]/, { message: "Şifre en az bir rakam içermelidir" })
    .regex(/[^A-Za-z0-9]/, { message: "Şifre en az bir özel karakter içermelidir" }),
  confirmPassword: z
    .string()
    .min(1, { message: "Şifre tekrarı gereklidir" }),
  name: z
    .string()
    .trim()
    .min(2, { message: "Ad soyad en az 2 karakter olmalıdır" })
    .max(100, { message: "Ad soyad çok uzun" })
    .regex(/^[a-zA-ZğüşıöçĞÜŞİÖÇ\s]+$/, { message: "Ad soyad sadece harf içerebilir" }),
  phone: z
    .string()
    .trim()
    .min(10, { message: "Geçerli bir telefon numarası giriniz" })
    .max(20, { message: "Telefon numarası çok uzun" })
    .regex(/^[\d\s\+\(\)-]+$/, { message: "Geçerli bir telefon numarası giriniz" }),
  userType: z.enum(["client", "lawyer"], {
    message: "Geçerli bir hesap türü seçiniz"
  }),
  specializations: z.array(z.string()).optional(),
  barAssociation: z.string().trim().max(100).optional(),
  barRegistrationDate: z.string().optional(),
  experience: z.string().optional()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Şifreler eşleşmiyor",
  path: ["confirmPassword"]
}).refine((data) => {
  // If lawyer, require specializations
  if (data.userType === "lawyer") {
    return data.specializations && data.specializations.length > 0;
  }
  return true;
}, {
  message: "En az bir uzmanlık alanı seçmelisiniz",
  path: ["specializations"]
}).refine((data) => {
  // If lawyer, require bar association
  if (data.userType === "lawyer") {
    return data.barAssociation && data.barAssociation.length > 0;
  }
  return true;
}, {
  message: "Baro bilgisi gereklidir",
  path: ["barAssociation"]
});

export type SignInFormData = z.infer<typeof signInSchema>;
export type SignUpFormData = z.infer<typeof signUpSchema>;
