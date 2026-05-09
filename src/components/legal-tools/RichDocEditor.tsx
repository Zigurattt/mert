// A4 görünümlü TipTap zengin metin editörü.
// DocModel ile iki yönlü çevrim için tiptapAdapter kullanılır.
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import { useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Bold, Italic, Underline as UnderlineIcon, AlignLeft, AlignCenter, AlignRight, List, ListOrdered, Heading2 } from "lucide-react";
import { docModelToTipTap, tiptapToDocModel } from "@/lib/documents/tiptapAdapter";
import type { DocModel } from "@/lib/documents/docModel";

interface Props {
  model: DocModel;
  onChange?: (next: DocModel) => void;
  readOnly?: boolean;
}

export const RichDocEditor = ({ model, onChange, readOnly = false }: Props) => {
  const initial = useMemo(() => docModelToTipTap(model), [model]);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: initial as any,
    editable: !readOnly,
    onUpdate: ({ editor }) => {
      if (!onChange) return;
      const json = editor.getJSON() as any;
      onChange(tiptapToDocModel(json, model.title));
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm max-w-none focus:outline-none min-h-[26cm] px-[2cm] py-[2cm] bg-white text-black [&_h1]:text-center [&_h1]:font-bold",
      },
    },
  });

  // Model dış kaynaktan değişirse editörü yeniden yükle
  useEffect(() => {
    if (!editor) return;
    const currentJson = JSON.stringify(editor.getJSON());
    const nextJson = JSON.stringify(initial);
    if (currentJson !== nextJson) editor.commands.setContent(initial as any, { emitUpdate: false });
  }, [editor, initial]);

  if (!editor) return null;

  const Tool = ({ active, onClick, children, label }: { active?: boolean; onClick: () => void; children: React.ReactNode; label: string }) => (
    <Button type="button" size="sm" variant={active ? "default" : "ghost"} onClick={onClick} aria-label={label} className="h-8 w-8 p-0">
      {children}
    </Button>
  );

  return (
    <div className="border rounded-lg bg-muted/40">
      {!readOnly && (
        <div className="flex items-center gap-1 p-2 border-b bg-background/60 sticky top-0 z-10 flex-wrap">
          <Tool label="Kalın" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}><Bold className="w-4 h-4" /></Tool>
          <Tool label="İtalik" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic className="w-4 h-4" /></Tool>
          <Tool label="Altı çizili" active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()}><UnderlineIcon className="w-4 h-4" /></Tool>
          <span className="w-px h-5 bg-border mx-1" />
          <Tool label="Başlık" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 className="w-4 h-4" /></Tool>
          <Tool label="Madde" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}><List className="w-4 h-4" /></Tool>
          <Tool label="Numara" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered className="w-4 h-4" /></Tool>
          <span className="w-px h-5 bg-border mx-1" />
          <Tool label="Sola" active={editor.isActive({ textAlign: "left" })} onClick={() => editor.chain().focus().setTextAlign("left").run()}><AlignLeft className="w-4 h-4" /></Tool>
          <Tool label="Ortala" active={editor.isActive({ textAlign: "center" })} onClick={() => editor.chain().focus().setTextAlign("center").run()}><AlignCenter className="w-4 h-4" /></Tool>
          <Tool label="Sağa" active={editor.isActive({ textAlign: "right" })} onClick={() => editor.chain().focus().setTextAlign("right").run()}><AlignRight className="w-4 h-4" /></Tool>
        </div>
      )}
      <div className="p-4 overflow-auto max-h-[80vh]">
        <div className="mx-auto shadow-lg" style={{ width: "21cm", minHeight: "29.7cm" }}>
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
};

export default RichDocEditor;
