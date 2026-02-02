import React, { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Toggle } from "@/components/ui/toggle";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Subscript,
  Superscript,
  Undo,
  Redo,
  RemoveFormatting,
  Indent,
  Outdent,
} from "lucide-react";

const FONTS = [
  { value: "Times New Roman", label: "Times New Roman" },
  { value: "Arial", label: "Arial" },
  { value: "Courier New", label: "Courier New" },
  { value: "Georgia", label: "Georgia" },
  { value: "Verdana", label: "Verdana" },
];

const FONT_SIZES = [
  { value: "10", label: "10" },
  { value: "11", label: "11" },
  { value: "12", label: "12" },
  { value: "14", label: "14" },
  { value: "16", label: "16" },
  { value: "18", label: "18" },
  { value: "20", label: "20" },
  { value: "24", label: "24" },
];

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ content, onChange, placeholder }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [selectedFont, setSelectedFont] = useState("Times New Roman");
  const [selectedSize, setSelectedSize] = useState("12");
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize content only once when component mounts or content changes externally
  useEffect(() => {
    if (editorRef.current && content && !isInitialized) {
      editorRef.current.innerHTML = content;
      setIsInitialized(true);
    }
  }, [content, isInitialized]);

  // Reset initialization when content is cleared
  useEffect(() => {
    if (!content) {
      setIsInitialized(false);
      if (editorRef.current) {
        editorRef.current.innerHTML = '';
      }
    }
  }, [content]);

  const saveSelection = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      return selection.getRangeAt(0).cloneRange();
    }
    return null;
  }, []);

  const restoreSelection = useCallback((range: Range | null) => {
    if (range) {
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  }, []);

  const execCommand = useCallback((command: string, value?: string) => {
    const savedRange = saveSelection();
    document.execCommand(command, false, value);
    
    // Ensure focus stays on editor
    if (editorRef.current) {
      editorRef.current.focus();
      if (savedRange) {
        restoreSelection(savedRange);
      }
      onChange(editorRef.current.innerHTML);
    }
  }, [onChange, saveSelection, restoreSelection]);

  const handleFontChange = (font: string) => {
    setSelectedFont(font);
    execCommand("fontName", font);
  };

  const handleSizeChange = (size: string) => {
    setSelectedSize(size);
    const savedRange = saveSelection();
    
    // Use fontSize with a temporary size value
    document.execCommand("fontSize", false, "7");
    
    // Then modify the font-size style
    if (editorRef.current) {
      const fontElements = editorRef.current.querySelectorAll('font[size="7"]');
      fontElements.forEach(el => {
        (el as HTMLElement).removeAttribute("size");
        (el as HTMLElement).style.fontSize = `${size}pt`;
      });
      
      editorRef.current.focus();
      if (savedRange) {
        restoreSelection(savedRange);
      }
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleInput = useCallback(() => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }, [onChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    // Handle keyboard shortcuts
    if (e.ctrlKey || e.metaKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          execCommand('bold');
          break;
        case 'i':
          e.preventDefault();
          execCommand('italic');
          break;
        case 'u':
          e.preventDefault();
          execCommand('underline');
          break;
        case 'z':
          e.preventDefault();
          execCommand(e.shiftKey ? 'redo' : 'undo');
          break;
        case 'y':
          e.preventDefault();
          execCommand('redo');
          break;
      }
    }
  }, [execCommand]);

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  }, []);

  const ToolbarButton = ({ 
    icon: Icon, 
    command, 
    tooltip, 
    value 
  }: { 
    icon: React.ElementType; 
    command: string; 
    tooltip: string; 
    value?: string;
  }) => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Toggle
            size="sm"
            onMouseDown={(e) => {
              e.preventDefault(); // Prevent losing focus from editor
            }}
            onClick={() => execCommand(command, value)}
            className="h-8 w-8 p-0 data-[state=on]:bg-primary/20"
          >
            <Icon className="h-4 w-4" />
          </Toggle>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">
          {tooltip}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );

  return (
    <div className="flex flex-col h-full border rounded-lg bg-card overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b bg-muted/30">
        {/* Font Family */}
        <Select value={selectedFont} onValueChange={handleFontChange}>
          <SelectTrigger className="w-[140px] h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FONTS.map(font => (
              <SelectItem key={font.value} value={font.value} style={{ fontFamily: font.value }}>
                {font.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Font Size */}
        <Select value={selectedSize} onValueChange={handleSizeChange}>
          <SelectTrigger className="w-[60px] h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FONT_SIZES.map(size => (
              <SelectItem key={size.value} value={size.value}>
                {size.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Text Formatting */}
        <ToolbarButton icon={Bold} command="bold" tooltip="Kalın (Ctrl+B)" />
        <ToolbarButton icon={Italic} command="italic" tooltip="İtalik (Ctrl+I)" />
        <ToolbarButton icon={Underline} command="underline" tooltip="Altı Çizili (Ctrl+U)" />
        <ToolbarButton icon={Strikethrough} command="strikeThrough" tooltip="Üstü Çizili" />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Subscript/Superscript */}
        <ToolbarButton icon={Subscript} command="subscript" tooltip="Alt Simge" />
        <ToolbarButton icon={Superscript} command="superscript" tooltip="Üst Simge" />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Alignment */}
        <ToolbarButton icon={AlignLeft} command="justifyLeft" tooltip="Sola Hizala" />
        <ToolbarButton icon={AlignCenter} command="justifyCenter" tooltip="Ortala" />
        <ToolbarButton icon={AlignRight} command="justifyRight" tooltip="Sağa Hizala" />
        <ToolbarButton icon={AlignJustify} command="justifyFull" tooltip="İki Yana Yasla" />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Lists */}
        <ToolbarButton icon={List} command="insertUnorderedList" tooltip="Madde İşaretli Liste" />
        <ToolbarButton icon={ListOrdered} command="insertOrderedList" tooltip="Numaralı Liste" />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Indent */}
        <ToolbarButton icon={Outdent} command="outdent" tooltip="Girintiyi Azalt" />
        <ToolbarButton icon={Indent} command="indent" tooltip="Girintiyi Artır" />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Undo/Redo */}
        <ToolbarButton icon={Undo} command="undo" tooltip="Geri Al (Ctrl+Z)" />
        <ToolbarButton icon={Redo} command="redo" tooltip="Yinele (Ctrl+Y)" />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Remove Formatting */}
        <ToolbarButton icon={RemoveFormatting} command="removeFormat" tooltip="Biçimlendirmeyi Kaldır" />
      </div>

      {/* A4 Document Area */}
      <ScrollArea className="flex-1 bg-muted/20 p-4">
        <div className="flex justify-center">
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            className="w-[210mm] min-h-[297mm] bg-white shadow-lg p-[25mm] text-black outline-none focus:ring-2 focus:ring-primary/20"
            style={{
              fontFamily: selectedFont,
              fontSize: `${selectedSize}pt`,
              lineHeight: "1.5",
              whiteSpace: "pre-wrap",
              wordWrap: "break-word",
            }}
            data-placeholder={placeholder}
          />
        </div>
      </ScrollArea>
    </div>
  );
};

export default RichTextEditor;
