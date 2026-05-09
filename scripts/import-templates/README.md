# İthal Şablon Build Script'leri

Bu klasördeki script'ler **build-time** çalışır; runtime'da yüklenmez.
Amaç: izinli (MIT/Apache/CC) GitHub depolarındaki Türk hukuk şablonlarını projemizin
`DocumentTemplate` şemasına çevirip `src/constants/documentTemplates/imported/` altına yazmak.

## Kullanım

```bash
bun run scripts/import-templates/fetch-v-lawyer-docs.ts
bun run scripts/import-templates/fetch-petition-generator.ts
bun run scripts/import-templates/fetch-legalmarkdown.ts
```

Üretilen her dosyada `source`, `license`, `sourceUrl` alanları zorunludur.
UI'da küçük "kaynak" rozeti gösterilir.

## Lisans Uyumluluğu

- **MIT / Apache 2.0 / BSD**: Lisans metni `imported/<repo>/LICENSE` olarak kopyalanır.
- **GPL / AGPL / LGPL**: Vendor edilmez. Bunun yerine kullanıcıya kaynak link'i gösterilir.
- **Özel/bilinmeyen lisans**: İmport edilmez.

## İhlal etme

Script'ler `--dry-run` ile çalıştırılırsa sadece raporlar; dosya yazmaz.
