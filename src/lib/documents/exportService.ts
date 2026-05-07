// Belge dışa aktarma orkestrasyonu — DocModel'i istenen formatta indirir.

import type { DocModel } from "./docModel";
import { renderDocxFromModel } from "./renderers/docxRenderer";
import { renderUdfFromModel } from "./renderers/udfRenderer";
import { renderHtmlFromModel } from "./renderers/htmlRenderer";

export type ExportFormat = "docx" | "pdf" | "udf" | "html";

function downloadBytes(bytes: Uint8Array | Blob, filename: string, mime: string) {
  const blob = bytes instanceof Blob ? bytes : new Blob([bytes as BlobPart], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function safeName(name: string): string {
  return name.replace(/[^\p{L}\p{N}\-_ ]+/gu, "").replace(/\s+/g, "_").slice(0, 80) || "belge";
}

export async function exportDocument(model: DocModel, format: ExportFormat): Promise<void> {
  const base = safeName(model.title);
  switch (format) {
    case "docx": {
      const bytes = await renderDocxFromModel(model);
      downloadBytes(bytes, `${base}.docx`, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      return;
    }
    case "udf": {
      const bytes = await renderUdfFromModel(model);
      downloadBytes(bytes, `${base}.udf`, "application/octet-stream");
      return;
    }
    case "html": {
      const html = renderHtmlFromModel(model);
      downloadBytes(new Blob([html], { type: "text/html;charset=utf-8" }), `${base}.html`, "text/html");
      return;
    }
    case "pdf": {
      const html = renderHtmlFromModel(model);
      const w = window.open("", "_blank");
      if (!w) throw new Error("Pop-up engellendi — yazdırma için izin verin.");
      w.document.open();
      w.document.write(html);
      w.document.close();
      // Yazdır penceresini font yüklendikten sonra aç
      const tryPrint = () => {
        try {
          w.focus();
          w.print();
        } catch {/* ignore */}
      };
      if (w.document.fonts && (w.document.fonts as any).ready) {
        (w.document.fonts as any).ready.then(() => setTimeout(tryPrint, 200));
      } else {
        setTimeout(tryPrint, 800);
      }
      return;
    }
  }
}
