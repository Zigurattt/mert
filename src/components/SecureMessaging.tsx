import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Lock, Send, User, Paperclip, FileText, Image, Download, Trash2, Eye, Check, CheckCheck, SmilePlus, Search, X, Filter, Calendar, Reply, CornerDownRight, Pencil, MoreVertical, Shield } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow, format, isAfter, isBefore, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import DocumentPreviewModal from "./DocumentPreviewModal";
import { checkNotificationPermission } from "@/utils/pushNotifications";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VoiceRecorder } from "./VoiceRecorder";
import { InlineAttachment } from "./InlineAttachment";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { validateLawyerText } from "@/lib/compliance/advertisingBan";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { MessageReadStatus } from "./MessageReadStatus";
import DocumentSuggestionsPanel from "./documents/DocumentSuggestionsPanel";

// Simple encryption utilities using Web Crypto API
const ENCRYPTION_KEY_NAME = 'secure_messaging_key';

async function getOrCreateEncryptionKey(): Promise<CryptoKey> {
  // Check if key exists in session storage
  const storedKey = sessionStorage.getItem(ENCRYPTION_KEY_NAME);
  if (storedKey) {
    const keyData = JSON.parse(storedKey);
    return await crypto.subtle.importKey(
      'jwk',
      keyData,
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
  }
  
  // Generate new key
  const key = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
  
  // Export and store
  const exportedKey = await crypto.subtle.exportKey('jwk', key);
  sessionStorage.setItem(ENCRYPTION_KEY_NAME, JSON.stringify(exportedKey));
  
  return key;
}

async function encryptMessage(message: string): Promise<string> {
  try {
    const key = await getOrCreateEncryptionKey();
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      data
    );
    
    // Combine IV and encrypted data
    const combined = new Uint8Array(iv.length + encrypted.byteLength);
    combined.set(iv);
    combined.set(new Uint8Array(encrypted), iv.length);
    
    // Convert to base64
    return btoa(String.fromCharCode(...combined));
  } catch (error) {
    console.error('Encryption error:', error);
    return message; // Fallback to plain text if encryption fails
  }
}

async function decryptMessage(encryptedMessage: string): Promise<string> {
  try {
    // Check if message is encrypted (base64 pattern)
    if (!encryptedMessage || !encryptedMessage.match(/^[A-Za-z0-9+/=]+$/)) {
      return encryptedMessage; // Return as-is if not encrypted
    }
    
    const key = await getOrCreateEncryptionKey();
    
    // Decode base64
    const combined = Uint8Array.from(atob(encryptedMessage), c => c.charCodeAt(0));
    
    // Extract IV and encrypted data
    const iv = combined.slice(0, 12);
    const encrypted = combined.slice(12);
    
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      encrypted
    );
    
    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  } catch (error) {
    // If decryption fails, message might be unencrypted
    return encryptedMessage;
  }
}

interface Message {
  id: string;
  appointment_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
  updated_at?: string;
  reply_to_id?: string | null;
  edited_at?: string | null;
  is_deleted?: boolean;
  attachment_url?: string | null;
  attachment_type?: string | null;
  attachment_name?: string | null;
}

interface SharedDocument {
  id: string;
  appointment_id: string;
  sender_id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  created_at: string;
}

interface MessageReaction {
  id: string;
  message_id: string;
  user_id: string;
  emoji: string;
  created_at: string;
}

interface SecureMessagingProps {
  appointmentId: string;
}

const MAX_FILE_SIZE = 30 * 1024 * 1024; // 30MB

export const SecureMessaging = ({ appointmentId }: SecureMessagingProps) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [documents, setDocuments] = useState<SharedDocument[]>([]);
  const [newMessage, setNewMessage] = useState("");

  // Faz 5: TBB Reklam Yasağı canlı dedektörü — yazma sırasında uyarı + Send disable
  const messageComplianceCheck = useMemo(
    () => validateLawyerText(newMessage),
    [newMessage]
  );
  const messageComplianceError = !messageComplianceCheck.ok ? messageComplianceCheck.reason : null;

  const [isLocked, setIsLocked] = useState(true);
  const [lockReason, setLockReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showDocuments, setShowDocuments] = useState(false);
  const [viewerRole, setViewerRole] = useState<"lawyer" | "client">("client");
  const [caseSpecialization, setCaseSpecialization] = useState<string | null>(null);
  const [caseSubSpecialization, setCaseSubSpecialization] = useState<string | null>(null);
  const [previewDocument, setPreviewDocument] = useState<SharedDocument | null>(null);
  const [messageReactions, setMessageReactions] = useState<{ [messageId: string]: { [emoji: string]: string[] } }>({});
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [editContent, setEditContent] = useState("");
  const [deleteConfirmMessage, setDeleteConfirmMessage] = useState<Message | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inlineFileInputRef = useRef<HTMLInputElement>(null);

  // Search and filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [filterSender, setFilterSender] = useState<"all" | "me" | "other">("all");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");

  const COMMON_EMOJIS = ["👍", "❤️", "😊", "😂", "😮", "🙏"];

  // Get replied message content
  const getReplyMessage = useCallback((replyToId: string | null | undefined) => {
    if (!replyToId) return null;
    return messages.find(m => m.id === replyToId);
  }, [messages]);

  // Filtered messages based on search and filters
  const filteredMessages = useMemo(() => {
    return messages.filter((message) => {
      // Search query filter
      if (searchQuery && !message.content.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      
      // Sender filter
      if (filterSender === "me" && message.sender_id !== user?.id) {
        return false;
      }
      if (filterSender === "other" && message.sender_id === user?.id) {
        return false;
      }
      
      // Date range filter
      if (filterDateFrom) {
        const messageDate = parseISO(message.created_at);
        const fromDate = parseISO(filterDateFrom);
        if (isBefore(messageDate, fromDate)) {
          return false;
        }
      }
      if (filterDateTo) {
        const messageDate = parseISO(message.created_at);
        const toDate = parseISO(filterDateTo + "T23:59:59");
        if (isAfter(messageDate, toDate)) {
          return false;
        }
      }
      
      return true;
    });
  }, [messages, searchQuery, filterSender, filterDateFrom, filterDateTo, user?.id]);

  const clearFilters = () => {
    setSearchQuery("");
    setFilterSender("all");
    setFilterDateFrom("");
    setFilterDateTo("");
  };

  const hasActiveFilters = searchQuery || filterSender !== "all" || filterDateFrom || filterDateTo;

  // Fetch reactions from database
  const fetchReactions = useCallback(async () => {
    if (messages.length === 0) return;
    
    try {
      const messageIds = messages.map(m => m.id);
      const { data, error } = await supabase
        .from('message_reactions')
        .select('*')
        .in('message_id', messageIds);
      
      if (error) throw error;
      
      // Group reactions by message and emoji
      const groupedReactions: { [messageId: string]: { [emoji: string]: string[] } } = {};
      
      (data || []).forEach((reaction: MessageReaction) => {
        if (!groupedReactions[reaction.message_id]) {
          groupedReactions[reaction.message_id] = {};
        }
        if (!groupedReactions[reaction.message_id][reaction.emoji]) {
          groupedReactions[reaction.message_id][reaction.emoji] = [];
        }
        groupedReactions[reaction.message_id][reaction.emoji].push(reaction.user_id);
      });
      
      setMessageReactions(groupedReactions);
    } catch (error) {
      console.error('Error fetching reactions:', error);
    }
  }, [messages]);

  // Handle reaction (save to database)
  const handleReaction = async (messageId: string, emoji: string) => {
    if (!user) return;
    
    try {
      const currentReactions = messageReactions[messageId]?.[emoji] || [];
      const hasReacted = currentReactions.includes(user.id);
      
      if (hasReacted) {
        // Remove reaction
        const { error } = await supabase
          .from('message_reactions')
          .delete()
          .eq('message_id', messageId)
          .eq('user_id', user.id)
          .eq('emoji', emoji);
        
        if (error) throw error;
        
        // Update local state
        setMessageReactions(prev => ({
          ...prev,
          [messageId]: {
            ...prev[messageId],
            [emoji]: (prev[messageId]?.[emoji] || []).filter(id => id !== user.id)
          }
        }));
      } else {
        // Add reaction
        const { error } = await supabase
          .from('message_reactions')
          .insert({
            message_id: messageId,
            user_id: user.id,
            emoji
          });
        
        if (error) throw error;
        
        // Update local state
        setMessageReactions(prev => ({
          ...prev,
          [messageId]: {
            ...prev[messageId],
            [emoji]: [...(prev[messageId]?.[emoji] || []), user.id]
          }
        }));
      }
    } catch (error) {
      console.error('Error handling reaction:', error);
      toast.error('Tepki eklenemedi');
    }
  };

  // Typing indicator broadcast
  const broadcastTyping = useCallback((typing: boolean) => {
    if (!user || isLocked) return;
    
    const channel = supabase.channel(`typing:${appointmentId}`);
    channel.send({
      type: 'broadcast',
      event: 'typing',
      payload: { user_id: user.id, is_typing: typing }
    });
  }, [user, appointmentId, isLocked]);

  const handleTyping = useCallback(() => {
    if (!isTyping) {
      setIsTyping(true);
      broadcastTyping(true);
    }
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Set new timeout to stop typing indicator after 2 seconds
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      broadcastTyping(false);
    }, 2000);
  }, [isTyping, broadcastTyping]);

  useEffect(() => {
    checkAccessAndFetchMessages();
    requestNotificationPermission();
    const messageChannel = subscribeToMessages();
    const documentChannel = subscribeToDocuments();
    const updateChannel = subscribeToMessageUpdates();
    const deleteChannel = subscribeToMessageDeletes();
    const reactionChannel = subscribeToReactions();
    
    // Subscribe to typing indicator
    const typingChannel = supabase
      .channel(`typing:${appointmentId}`)
      .on('broadcast', { event: 'typing' }, (payload) => {
        if (payload.payload.user_id !== user?.id) {
          setOtherUserTyping(payload.payload.is_typing);
        }
      })
      .subscribe();
    
    return () => {
      supabase.removeChannel(messageChannel);
      supabase.removeChannel(documentChannel);
      supabase.removeChannel(updateChannel);
      supabase.removeChannel(deleteChannel);
      supabase.removeChannel(reactionChannel);
      supabase.removeChannel(typingChannel);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [appointmentId, user]);

  // Fetch reactions when messages change
  useEffect(() => {
    fetchReactions();
  }, [messages, fetchReactions]);

  useEffect(() => {
    scrollToBottom();
    markMessagesAsRead();
  }, [messages]);

  const requestNotificationPermission = async () => {
    await checkNotificationPermission();
  };

  const markMessagesAsRead = useCallback(async () => {
    if (!user || messages.length === 0) return;
    
    const unreadMessages = messages.filter(
      (m) => m.sender_id !== user.id && !m.is_read
    );
    
    if (unreadMessages.length === 0) return;
    
    try {
      await supabase
        .from("messages")
        .update({ is_read: true })
        .in("id", unreadMessages.map((m) => m.id));
      
      setMessages((prev) =>
        prev.map((m) =>
          unreadMessages.some((u) => u.id === m.id) ? { ...m, is_read: true } : m
        )
      );
    } catch (error) {
      console.error("Error marking messages as read:", error);
    }
  }, [user, messages]);

  const checkAccessAndFetchMessages = async () => {
    if (!user) return;

    try {
      const { data: appointment, error: appointmentError } = await supabase
        .from("appointments")
        .select(`
          *,
          client:clients(user_id),
          lawyer:lawyers(user_id),
          case_listing:case_listings(specialization, sub_specialization)
        `)
        .eq("id", appointmentId)
        .single();

      if (appointmentError) throw appointmentError;

      const isClient = appointment.client?.user_id === user.id;
      const isLawyer = appointment.lawyer?.user_id === user.id;
      setViewerRole(isLawyer ? "lawyer" : "client");

      // Belge önerileri için dava türü
      const cl: any = (appointment as any).case_listing;
      setCaseSpecialization(cl?.specialization ?? null);
      setCaseSubSpecialization(cl?.sub_specialization ?? null);

      if (!isClient && !isLawyer) {
        setIsLocked(true);
        setLockReason("Bu görüşmeye erişim yetkiniz yok.");
        setLoading(false);
        return;
      }

      if (appointment.payment_status !== "paid") {
        setIsLocked(true);
        setLockReason(
          "Güvenlik ve iş yükü yönetimi nedeniyle, ödeme tamamlanmadan mesajlaşma paneli kapalıdır. Lütfen randevu ücretini ödeyerek mesajlaşmayı başlatın."
        );
        setLoading(false);
        return;
      }

      if (appointment.status !== "confirmed") {
        setIsLocked(true);
        setLockReason(
          "Mesajlaşma yalnızca onaylanmış randevular için aktif edilir. Lütfen avukatınızın randevuyu onaylamasını bekleyin."
        );
        setLoading(false);
        return;
      }

      setIsLocked(false);
      await Promise.all([fetchMessages(), fetchDocuments()]);
    } catch (error) {
      console.error("Error checking access:", error);
      toast.error("Erişim kontrolü sırasında hata oluştu");
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("appointment_id", appointmentId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      setMessages(data || []);
    } catch (error) {
      console.error("Error fetching messages:", error);
      toast.error("Mesajlar yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from("shared_documents")
        .select("*")
        .eq("appointment_id", appointmentId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error("Error fetching documents:", error);
    }
  };

  const subscribeToMessages = () => {
    const channel = supabase
      .channel(`messages:${appointmentId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `appointment_id=eq.${appointmentId}`,
        },
        (payload) => {
          const newMessage = payload.new as Message;
          setMessages((prev) => [...prev, newMessage]);
          
          // Popup toast bildirimi göster
          if (newMessage.sender_id !== user?.id) {
            toast("Yeni Mesaj", {
              description: newMessage.content.substring(0, 100) + (newMessage.content.length > 100 ? "..." : ""),
              duration: 5000,
            });
            
            // Browser notification
            if (Notification.permission === "granted") {
              new Notification("Yeni Mesaj", {
                body: newMessage.content.substring(0, 100),
                icon: "/favicon.ico",
                tag: `message-${newMessage.id}`,
              });
            }
            
            createInAppNotification(newMessage);
          }
        }
      )
      .subscribe();

    return channel;
  };

  const subscribeToMessageUpdates = () => {
    const channel = supabase
      .channel(`message-updates:${appointmentId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "messages",
          filter: `appointment_id=eq.${appointmentId}`,
        },
        (payload) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === payload.new.id ? (payload.new as Message) : m))
          );
        }
      )
      .subscribe();

    return channel;
  };

  const subscribeToMessageDeletes = () => {
    const channel = supabase
      .channel(`message-deletes:${appointmentId}`)
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "messages",
          filter: `appointment_id=eq.${appointmentId}`,
        },
        (payload) => {
          setMessages((prev) => prev.filter((m) => m.id !== payload.old.id));
        }
      )
      .subscribe();

    return channel;
  };

  // Subscribe to reaction changes
  const subscribeToReactions = () => {
    const channel = supabase
      .channel(`reactions:${appointmentId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "message_reactions",
        },
        () => {
          // Refetch reactions when any change occurs
          fetchReactions();
        }
      )
      .subscribe();
    
    return channel;
  };

  const createInAppNotification = async (message: Message) => {
    if (!user) return;
    
    try {
      // Get appointment details to find the OTHER user (recipient)
      const { data: appointment } = await supabase
        .from("appointments")
        .select(`
          client:clients(user_id, name),
          lawyer:lawyers(user_id, name)
        `)
        .eq("id", appointmentId)
        .single();

      if (!appointment) return;

      // Determine who should receive the notification (the OTHER party)
      const isClientSender = appointment.client?.user_id === message.sender_id;
      const recipientUserId = isClientSender 
        ? appointment.lawyer?.user_id 
        : appointment.client?.user_id;
      
      const senderName = isClientSender 
        ? appointment.client?.name || 'Müvekkil'
        : appointment.lawyer?.name || 'Avukat';

      if (!recipientUserId) return;

      // Send notification to the RECIPIENT, not the sender
      await supabase.from("notifications").insert({
        user_id: recipientUserId,
        title: `${senderName}'dan Yeni Mesaj`,
        message: message.content.substring(0, 100) + (message.content.length > 100 ? "..." : ""),
        type: "new_message",
        related_id: appointmentId,
        related_type: "appointment",
      });
    } catch (error) {
      console.error("Error creating notification:", error);
    }
  };

  const subscribeToDocuments = () => {
    const channel = supabase
      .channel(`documents:${appointmentId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "shared_documents",
          filter: `appointment_id=eq.${appointmentId}`,
        },
        (payload) => {
          setDocuments((prev) => [payload.new as SharedDocument, ...prev]);
        }
      )
      .subscribe();

    return channel;
  };

  const sendMessage = async (attachmentData?: { url: string; type: string; name: string }) => {
    if ((!newMessage.trim() && !attachmentData) || !user) return;

    // TBB Reklam Yasağı (Madde 7/c, 11) — mesaj içerik filtresi.
    // Avukat, müvekkile garanti / "kazanırız" / "en iyi" gibi taahhütlerde bulunamaz.
    if (newMessage.trim()) {
      const { validateLawyerText } = await import("@/lib/compliance/advertisingBan");
      const check = validateLawyerText(newMessage);
      if (!check.ok) {
        toast.error(check.reason || "TBB Reklam Yasağı: Mesajda yasaklı ifade var.");
        return;
      }
    }

    try {
      const { error } = await supabase.from("messages").insert({
        appointment_id: appointmentId,
        sender_id: user.id,
        content: newMessage.trim() || (attachmentData ? "📎 Ek dosya" : ""),
        reply_to_id: replyingTo?.id || null,
        attachment_url: attachmentData?.url || null,
        attachment_type: attachmentData?.type || null,
        attachment_name: attachmentData?.name || null,
      });

      if (error) throw error;

      setNewMessage("");
      setReplyingTo(null);
      toast.success("Mesaj gönderildi");
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Mesaj gönderilemedi");
    }
  };

  // Edit message
  const startEditMessage = (message: Message) => {
    setEditingMessage(message);
    setEditContent(message.content);
  };

  const saveEditMessage = async () => {
    if (!editingMessage || !editContent.trim()) return;

    try {
      const { error } = await supabase
        .from("messages")
        .update({ 
          content: editContent.trim(),
          edited_at: new Date().toISOString()
        })
        .eq("id", editingMessage.id);

      if (error) throw error;

      setMessages((prev) =>
        prev.map((m) =>
          m.id === editingMessage.id
            ? { ...m, content: editContent.trim(), edited_at: new Date().toISOString() }
            : m
        )
      );
      setEditingMessage(null);
      setEditContent("");
      toast.success("Mesaj düzenlendi");
    } catch (error) {
      console.error("Error editing message:", error);
      toast.error("Mesaj düzenlenemedi");
    }
  };

  // Delete message
  const confirmDeleteMessage = async () => {
    if (!deleteConfirmMessage) return;

    try {
      const { error } = await supabase
        .from("messages")
        .delete()
        .eq("id", deleteConfirmMessage.id);

      if (error) throw error;

      setMessages((prev) => prev.filter((m) => m.id !== deleteConfirmMessage.id));
      setDeleteConfirmMessage(null);
      toast.success("Mesaj silindi");
    } catch (error) {
      console.error("Error deleting message:", error);
      toast.error("Mesaj silinemedi");
    }
  };

  // Handle voice message
  const handleVoiceMessage = async (audioBlob: Blob, duration: number) => {
    if (!user) return;

    try {
      setUploading(true);
      const timestamp = Date.now();
      const fileName = `voice_${timestamp}.webm`;
      const filePath = `${user.id}/${appointmentId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("shared-documents")
        .upload(filePath, audioBlob);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("shared-documents")
        .getPublicUrl(filePath);

      await sendMessage({
        url: urlData.publicUrl,
        type: audioBlob.type,
        name: `Sesli mesaj (${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')})`
      });

    } catch (error) {
      console.error("Error sending voice message:", error);
      toast.error("Sesli mesaj gönderilemedi");
    } finally {
      setUploading(false);
    }
  };

  // Handle inline file attachment
  const handleInlineFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    if (file.size > MAX_FILE_SIZE) {
      toast.error("Dosya boyutu 30MB'dan büyük olamaz");
      return;
    }

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Sadece PDF, DOC, DOCX ve resim dosyaları yüklenebilir");
      return;
    }

    setUploading(true);

    try {
      const timestamp = Date.now();
      const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const filePath = `${user.id}/${appointmentId}/${timestamp}_${sanitizedName}`;

      const { error: uploadError } = await supabase.storage
        .from("shared-documents")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("shared-documents")
        .getPublicUrl(filePath);

      await sendMessage({
        url: urlData.publicUrl,
        type: file.type,
        name: file.name
      });

    } catch (error) {
      console.error("Error uploading inline file:", error);
      toast.error("Dosya yüklenemedi");
    } finally {
      setUploading(false);
      if (inlineFileInputRef.current) {
        inlineFileInputRef.current.value = "";
      }
    }
  };

  const handleReply = (message: Message) => {
    setReplyingTo(message);
  };

  const cancelReply = () => {
    setReplyingTo(null);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    if (file.size > MAX_FILE_SIZE) {
      toast.error("Dosya boyutu 30MB'dan büyük olamaz");
      return;
    }

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Sadece PDF, DOC, DOCX ve resim dosyaları yüklenebilir");
      return;
    }

    setUploading(true);

    try {
      const timestamp = Date.now();
      const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const filePath = `${user.id}/${appointmentId}/${timestamp}_${sanitizedName}`;

      const { error: uploadError } = await supabase.storage
        .from("shared-documents")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { error: dbError } = await supabase.from("shared_documents").insert({
        appointment_id: appointmentId,
        sender_id: user.id,
        file_name: file.name,
        file_path: filePath,
        file_size: file.size,
        mime_type: file.type,
      });

      if (dbError) throw dbError;

      toast.success("Dosya yüklendi");
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Dosya yüklenemedi");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const downloadDocument = async (doc: SharedDocument) => {
    try {
      const { data, error } = await supabase.storage
        .from("shared-documents")
        .download(doc.file_path);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.file_name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading document:", error);
      toast.error("Dosya indirilemedi");
    }
  };

  const deleteDocument = async (doc: SharedDocument) => {
    if (doc.sender_id !== user?.id) {
      toast.error("Sadece kendi yüklediğiniz dosyaları silebilirsiniz");
      return;
    }

    try {
      await supabase.storage.from("shared-documents").remove([doc.file_path]);
      await supabase.from("shared_documents").delete().eq("id", doc.id);
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
      toast.success("Dosya silindi");
    } catch (error) {
      console.error("Error deleting document:", error);
      toast.error("Dosya silinemedi");
    }
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith("image/")) return <Image className="h-4 w-4" />;
    return <FileText className="h-4 w-4" />;
  };

  const canPreview = (mimeType: string) => {
    return mimeType.startsWith("image/") || mimeType === "application/pdf";
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Güvenli Mesajlaşma</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Yükleniyor...</p>
        </CardContent>
      </Card>
    );
  }

  if (isLocked) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Güvenli Mesajlaşma - Kilitli
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <Lock className="h-4 w-4" />
            <AlertDescription className="ml-2">{lockReason}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="flex flex-col h-[600px]">
        <CardHeader className="pb-2 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CardTitle>Güvenli Mesajlaşma</CardTitle>
              <div className="flex items-center gap-1 px-2 py-1 bg-green-500/10 text-green-600 dark:text-green-400 rounded-full text-xs font-medium">
                <Shield className="h-3 w-3" />
                <span>Şifreli</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={showSearch ? "default" : "outline"}
                size="sm"
                onClick={() => setShowSearch(!showSearch)}
              >
                <Search className="h-4 w-4" />
              </Button>
              <Button
                variant={showDocuments ? "default" : "outline"}
                size="sm"
                onClick={() => setShowDocuments(!showDocuments)}
              >
                <FileText className="h-4 w-4 mr-2" />
                Belgeler ({documents.length})
              </Button>
            </div>
          </div>
          
          {/* Search and Filter Bar */}
          {showSearch && (
            <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Mesajlarda ara..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                {hasActiveFilters && (
                  <Button variant="ghost" size="icon" onClick={clearFilters} title="Filtreleri temizle">
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              
              <div className="flex flex-wrap gap-2">
                <Select value={filterSender} onValueChange={(v: "all" | "me" | "other") => setFilterSender(v)}>
                  <SelectTrigger className="w-[140px] h-8">
                    <Filter className="h-3 w-3 mr-2" />
                    <SelectValue placeholder="Gönderen" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tümü</SelectItem>
                    <SelectItem value="me">Benim</SelectItem>
                    <SelectItem value="other">Karşı Taraf</SelectItem>
                  </SelectContent>
                </Select>
                
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-muted-foreground" />
                  <Input
                    type="date"
                    value={filterDateFrom}
                    onChange={(e) => setFilterDateFrom(e.target.value)}
                    className="w-[130px] h-8"
                    placeholder="Başlangıç"
                  />
                  <span className="text-muted-foreground">-</span>
                  <Input
                    type="date"
                    value={filterDateTo}
                    onChange={(e) => setFilterDateTo(e.target.value)}
                    className="w-[130px] h-8"
                    placeholder="Bitiş"
                  />
                </div>
              </div>
              
              {hasActiveFilters && (
                <p className="text-xs text-muted-foreground">
                  {filteredMessages.length} / {messages.length} mesaj gösteriliyor
                </p>
              )}
            </div>
          )}
        </CardHeader>
        <CardContent className="flex-1 flex flex-col gap-4 p-4 overflow-hidden">
          {showDocuments ? (
            <ScrollArea className="flex-1">
              <div className="space-y-3">
                <DocumentSuggestionsPanel
                  specialization={caseSpecialization}
                  subSpecialization={caseSubSpecialization}
                  uploadedFileNames={documents.map((d) => d.file_name)}
                  viewerRole={viewerRole}
                  defaultOpen={false}
                />
                {documents.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    Henüz paylaşılan belge yok.
                  </p>
                ) : (
                  documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        {getFileIcon(doc.mime_type)}
                        <div>
                          <p className="text-sm font-medium truncate max-w-[200px]">
                            {doc.file_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatFileSize(doc.file_size)} •{" "}
                            {formatDistanceToNow(new Date(doc.created_at), {
                              addSuffix: true,
                              locale: tr,
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {canPreview(doc.mime_type) && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setPreviewDocument(doc)}
                            title="Önizle"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => downloadDocument(doc)}
                          title="İndir"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        {doc.sender_id === user?.id && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteDocument(doc)}
                            title="Sil"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          ) : (
            <ScrollArea className="flex-1 pr-4" ref={scrollRef}>
              <div className="space-y-4">
                {filteredMessages.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    {hasActiveFilters 
                      ? "Filtrelere uygun mesaj bulunamadı." 
                      : "Henüz mesaj yok. İlk mesajı gönderin!"}
                  </p>
                ) : (
                  filteredMessages.map((message) => {
                    const reactions = messageReactions[message.id] || {};
                    const reactionEntries = Object.entries(reactions).filter(([_, users]) => users.length > 0);
                    const isOwnMessage = message.sender_id === user?.id;
                    
                    // Highlight search query in message
                    const highlightText = (text: string) => {
                      if (!searchQuery) return text;
                      const parts = text.split(new RegExp(`(${searchQuery})`, 'gi'));
                      return parts.map((part, i) => 
                        part.toLowerCase() === searchQuery.toLowerCase() 
                          ? <mark key={i} className="bg-yellow-500/30 rounded px-0.5">{part}</mark>
                          : part
                      );
                    };
                    
                    const replyMessage = getReplyMessage(message.reply_to_id);
                    
                    return (
                      <div
                        key={message.id}
                        className={`flex group ${isOwnMessage ? "justify-end" : "justify-start"}`}
                      >
                        <div className="flex flex-col max-w-[70%]">
                          {/* Reply reference */}
                          {replyMessage && (
                            <div 
                              className={`flex items-center gap-1 text-xs mb-1 px-2 py-1 rounded-t-lg border-l-2 ${
                                isOwnMessage
                                  ? "bg-primary/20 border-primary/50 text-primary-foreground/70"
                                  : "bg-muted/50 border-muted-foreground/30 text-muted-foreground"
                              }`}
                            >
                              <CornerDownRight className="h-3 w-3" />
                              <span className="truncate">
                                {replyMessage.content.substring(0, 50)}
                                {replyMessage.content.length > 50 ? "..." : ""}
                              </span>
                            </div>
                          )}
                          
                          <div
                            className={`rounded-lg p-3 ${
                              isOwnMessage ? "bg-primary text-primary-foreground" : "bg-muted"
                            } ${replyMessage ? "rounded-tl-none" : ""}`}
                          >
                            <div className="flex items-start gap-2">
                              <User className="h-4 w-4 mt-1 flex-shrink-0" />
                              <div className="flex-1">
                                <p className="text-sm break-words">{highlightText(message.content)}</p>
                                
                                {/* Inline attachment */}
                                {message.attachment_url && message.attachment_type && (
                                  <InlineAttachment
                                    url={message.attachment_url}
                                    type={message.attachment_type}
                                    name={message.attachment_name || "Ek dosya"}
                                    isOwnMessage={isOwnMessage}
                                  />
                                )}
                                
                                <div
                                  className={`flex items-center gap-1.5 text-xs mt-1 ${
                                    isOwnMessage ? "text-primary-foreground/70" : "text-muted-foreground"
                                  }`}
                                >
                                  <span>
                                    {formatDistanceToNow(new Date(message.created_at), {
                                      addSuffix: true,
                                      locale: tr,
                                    })}
                                  </span>
                                  {message.edited_at && (
                                    <span className="italic">(düzenlendi)</span>
                                  )}
                                  <MessageReadStatus
                                    isRead={message.is_read}
                                    sentAt={message.created_at}
                                    readAt={message.updated_at}
                                    isOwnMessage={isOwnMessage}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Reactions, Reply, Edit, Delete */}
                          <div className="flex items-center gap-1 mt-1 flex-wrap">
                            {/* Reply button */}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => handleReply(message)}
                              title="Yanıtla"
                            >
                              <Reply className="h-3 w-3" />
                            </Button>
                            
                            {/* Edit/Delete dropdown for own messages */}
                            {isOwnMessage && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <MoreVertical className="h-3 w-3" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => startEditMessage(message)}>
                                    <Pencil className="h-3 w-3 mr-2" />
                                    Düzenle
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => setDeleteConfirmMessage(message)}
                                    className="text-destructive"
                                  >
                                    <Trash2 className="h-3 w-3 mr-2" />
                                    Sil
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                            
                            {reactionEntries.map(([emoji, users]) => (
                              <button
                                key={emoji}
                                onClick={() => handleReaction(message.id, emoji)}
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs transition-colors ${
                                  users.includes(user?.id || '')
                                    ? "bg-primary/20 border border-primary/40"
                                    : "bg-muted hover:bg-muted/80 border border-transparent"
                                }`}
                              >
                                <span>{emoji}</span>
                                <span className="text-muted-foreground">{users.length}</span>
                              </button>
                            ))}
                            
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <SmilePlus className="h-3 w-3" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-2" align="start">
                                <div className="flex gap-1">
                                  {COMMON_EMOJIS.map((emoji) => (
                                    <button
                                      key={emoji}
                                      onClick={() => handleReaction(message.id, emoji)}
                                      className="p-1.5 hover:bg-muted rounded transition-colors text-lg"
                                    >
                                      {emoji}
                                    </button>
                                  ))}
                                </div>
                              </PopoverContent>
                            </Popover>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </ScrollArea>
          )}

          {/* Typing indicator */}
          {otherUserTyping && (
            <div className="flex items-center gap-2 px-2 py-1 text-sm text-muted-foreground">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span>Yazıyor...</span>
            </div>
          )}

          {/* Reply indicator */}
          {replyingTo && (
            <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg border-l-2 border-primary">
              <Reply className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground">Yanıtlanıyor:</p>
                <p className="text-sm truncate">{replyingTo.content}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={cancelReply}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          <div className="flex gap-2">
            {/* Document upload */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.webp"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="h-[60px] w-[60px]"
              title="Belge yükle (max 30MB)"
            >
              <Paperclip className={`h-5 w-5 ${uploading ? "animate-pulse" : ""}`} />
            </Button>
            
            {/* Inline file attachment */}
            <input
              type="file"
              ref={inlineFileInputRef}
              onChange={handleInlineFileUpload}
              className="hidden"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.webp"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => inlineFileInputRef.current?.click()}
              disabled={uploading}
              className="h-[60px] w-[60px]"
              title="Mesaja dosya ekle"
            >
              <Image className={`h-5 w-5 ${uploading ? "animate-pulse" : ""}`} />
            </Button>
            
            {/* Voice recorder */}
            <VoiceRecorder onSend={handleVoiceMessage} disabled={uploading} />
            
            <div className="flex-1 flex flex-col gap-1">
              <Textarea
                placeholder={replyingTo ? "Yanıtınızı yazın..." : "Mesajınızı yazın..."}
                value={newMessage}
                onChange={(e) => {
                  setNewMessage(e.target.value);
                  handleTyping();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                  if (e.key === "Escape" && replyingTo) {
                    cancelReply();
                  }
                }}
                aria-invalid={!!messageComplianceError}
                className={`min-h-[60px] resize-none ${messageComplianceError ? "border-destructive focus-visible:ring-destructive/30" : ""}`}
              />
              {messageComplianceError && (
                <p className="text-xs text-destructive flex items-center gap-1 px-1" role="alert">
                  <Shield className="w-3 h-3 shrink-0" /> {messageComplianceError}
                </p>
              )}
            </div>
            <Button
              onClick={() => sendMessage()}
              disabled={!newMessage.trim() || uploading || !!messageComplianceError}
              className="h-[60px] w-[60px]"
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Document Preview Modal */}
      <DocumentPreviewModal
        isOpen={!!previewDocument}
        onClose={() => setPreviewDocument(null)}
        document={previewDocument}
      />

      {/* Edit Message Dialog */}
      <Dialog open={!!editingMessage} onOpenChange={() => setEditingMessage(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mesajı Düzenle</DialogTitle>
          </DialogHeader>
          <Textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="min-h-[100px]"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingMessage(null)}>
              İptal
            </Button>
            <Button onClick={saveEditMessage} disabled={!editContent.trim()}>
              Kaydet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirmMessage} onOpenChange={() => setDeleteConfirmMessage(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mesajı Sil</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">
            Bu mesajı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmMessage(null)}>
              İptal
            </Button>
            <Button variant="destructive" onClick={confirmDeleteMessage}>
              Sil
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
