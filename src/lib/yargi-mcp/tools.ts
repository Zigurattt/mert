// Yargı MCP — Türk hukuk veritabanı araçları
// 24 temel araç + birleşik Bedesten/AYM/Sayıştay araçları
// https://github.com/saidsurucu/yargi-mcp

export const YARGI_MCP_TOOLS = {
  // Birleşik Bedesten (5 mahkeme tek aramada)
  BEDESTEN_SEARCH: "search_bedesten_unified",
  BEDESTEN_DOC: "get_bedesten_document_markdown",
  // Emsal (UYAP)
  EMSAL_SEARCH: "search_emsal_detailed_decisions",
  EMSAL_DOC: "get_emsal_document_markdown",
  // Uyuşmazlık
  UYUSMAZLIK_SEARCH: "search_uyusmazlik_decisions",
  UYUSMAZLIK_DOC: "get_uyusmazlik_document_markdown_from_url",
  // Anayasa Mahkemesi (Norm + Bireysel birleşik)
  ANAYASA_SEARCH: "search_anayasa_unified",
  ANAYASA_DOC: "get_anayasa_document_unified",
  // KİK
  KIK_SEARCH: "search_kik_decisions",
  KIK_DOC: "get_kik_document_markdown",
  // Rekabet Kurumu
  REKABET_SEARCH: "search_rekabet_kurumu_decisions",
  REKABET_DOC: "get_rekabet_kurumu_document",
  // Sayıştay
  SAYISTAY_GENEL: "search_sayistay_genel_kurul",
  SAYISTAY_TEMYIZ: "search_sayistay_temyiz_kurulu",
  SAYISTAY_DAIRE: "search_sayistay_daire",
  SAYISTAY_DOC_GENEL: "get_sayistay_genel_kurul_document_markdown",
  SAYISTAY_DOC_TEMYIZ: "get_sayistay_temyiz_kurulu_document_markdown",
  SAYISTAY_DOC_DAIRE: "get_sayistay_daire_document_markdown",
  // KVKK
  KVKK_SEARCH: "search_kvkk_decisions",
  KVKK_DOC: "get_kvkk_document_markdown",
  // BDDK
  BDDK_SEARCH: "search_bddk_decisions",
  BDDK_DOC: "get_bddk_document_markdown",
  // GİB Özelgeleri
  GIB_SEARCH: "search_gib_ozelge",
  GIB_DOC: "get_gib_ozelge_document_markdown",
  // Sigorta Tahkim
  SIGORTA_SEARCH: "search_sigorta_tahkim_decisions",
  SIGORTA_DOC: "get_sigorta_tahkim_document_markdown",
  SIGORTA_WITHIN: "search_within_sigorta_tahkim_issue",
} as const;

export type YargiToolName = (typeof YARGI_MCP_TOOLS)[keyof typeof YARGI_MCP_TOOLS];

// Bedesten birim adı kataloğu — UI'da daire/kurul filtresi için
// (özet liste; tam 79 seçenek için MCP server'a bakın)
export const BEDESTEN_COURT_TYPES = [
  { value: "YARGITAYKARARI", label: "Yargıtay Kararı" },
  { value: "DANISTAYKARAR", label: "Danıştay Kararı" },
  { value: "YERELHUKUK", label: "Yerel Hukuk Mahkemesi" },
  { value: "ISTINAFHUKUK", label: "İstinaf Hukuk Mahkemesi" },
  { value: "KYB", label: "Kanun Yararına Bozma (KYB)" },
] as const;

export const YARGITAY_BIRIMLER = [
  "Hukuk Genel Kurulu",
  "1. Hukuk Dairesi",
  "2. Hukuk Dairesi",
  "3. Hukuk Dairesi",
  "4. Hukuk Dairesi",
  "5. Hukuk Dairesi",
  "6. Hukuk Dairesi",
  "7. Hukuk Dairesi",
  "8. Hukuk Dairesi",
  "9. Hukuk Dairesi",
  "10. Hukuk Dairesi",
  "11. Hukuk Dairesi",
  "12. Hukuk Dairesi",
  "13. Hukuk Dairesi",
  "14. Hukuk Dairesi",
  "15. Hukuk Dairesi",
  "16. Hukuk Dairesi",
  "17. Hukuk Dairesi",
  "18. Hukuk Dairesi",
  "19. Hukuk Dairesi",
  "20. Hukuk Dairesi",
  "21. Hukuk Dairesi",
  "22. Hukuk Dairesi",
  "23. Hukuk Dairesi",
  "Ceza Genel Kurulu",
  "1. Ceza Dairesi",
  "2. Ceza Dairesi",
  "3. Ceza Dairesi",
  "4. Ceza Dairesi",
  "5. Ceza Dairesi",
  "6. Ceza Dairesi",
  "7. Ceza Dairesi",
  "8. Ceza Dairesi",
  "9. Ceza Dairesi",
  "10. Ceza Dairesi",
  "11. Ceza Dairesi",
  "12. Ceza Dairesi",
  "13. Ceza Dairesi",
  "14. Ceza Dairesi",
  "15. Ceza Dairesi",
  "16. Ceza Dairesi",
  "17. Ceza Dairesi",
  "18. Ceza Dairesi",
  "19. Ceza Dairesi",
  "20. Ceza Dairesi",
  "21. Ceza Dairesi",
  "22. Ceza Dairesi",
  "23. Ceza Dairesi",
  "Büyük Genel Kurul",
  "Başkanlar Kurulu",
] as const;

export const DANISTAY_BIRIMLER = [
  "İdari Dava Daireleri Kurulu",
  "Vergi Dava Daireleri Kurulu",
  "1. Daire",
  "2. Daire",
  "3. Daire",
  "4. Daire",
  "5. Daire",
  "6. Daire",
  "7. Daire",
  "8. Daire",
  "9. Daire",
  "10. Daire",
  "11. Daire",
  "12. Daire",
  "13. Daire",
  "14. Daire",
  "15. Daire",
  "16. Daire",
  "17. Daire",
  "İçtihatları Birleştirme Kurulu",
  "Askeri Yüksek İdare Mahkemesi",
  "Başkanlar Kurulu",
] as const;
