import { z } from "zod";

// Case Listing Validation Schema
export const caseListingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(10, { message: "Başlık en az 10 karakter olmalıdır" })
    .max(200, { message: "Başlık en fazla 200 karakter olabilir" }),
  description: z
    .string()
    .trim()
    .min(50, { message: "Açıklama en az 50 karakter olmalıdır" })
    .max(5000, { message: "Açıklama en fazla 5000 karakter olabilir" })
    .refine((val) => {
      // Check for phone numbers (various Turkish formats)
      const phoneRegex = /(\+90|0)?\s?[5][0-9]{2}\s?[0-9]{3}\s?[0-9]{2}\s?[0-9]{2}|(\+90|0)?\s?[2-4][0-9]{2}\s?[0-9]{3}\s?[0-9]{2}\s?[0-9]{2}|[0-9]{10,11}/;
      // Check for email addresses
      const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
      return !phoneRegex.test(val) && !emailRegex.test(val);
    }, { message: "Açıklamada telefon numarası veya e-posta adresi paylaşamazsınız" }),
  specialization: z
    .string()
    .trim()
    .min(1, { message: "Uzmanlık alanı seçmelisiniz" })
    .max(100, { message: "Uzmanlık alanı çok uzun" }),
  subSpecialization: z
    .string()
    .trim()
    .max(100, { message: "Alt uzmanlık alanı çok uzun" })
    .optional(),
  budget: z
    .string()
    .trim()
    .min(1, { message: "Bütçe giriniz" })
    .refine((val) => !isNaN(Number(val)), { message: "Geçerli bir bütçe giriniz" })
    .refine((val) => Number(val) >= 500, { message: "Minimum bütçe 500 TL olmalıdır" })
    .refine((val) => Number(val) <= 10000000, { message: "Bütçe çok yüksek" })
});

export type CaseListingFormData = z.infer<typeof caseListingSchema>;
