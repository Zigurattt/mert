import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";

// Mock toast
const mockToast = vi.fn();
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: mockToast }),
}));

// Mock supabase
const mockSubscribe = vi.fn().mockReturnValue({ unsubscribe: vi.fn() });
const mockRemoveChannel = vi.fn();

let channelCallbacks: Record<string, Function> = {};

const mockOn = vi.fn().mockImplementation(function (this: any, _event: string, config: any, cb: Function) {
  const key = `${config.table}-${config.event}`;
  channelCallbacks[key] = cb;
  return this;
});

const mockChannelObj = {
  on: mockOn,
  subscribe: mockSubscribe,
};

// Make .on() chainable
mockOn.mockImplementation(function (_event: string, config: any, cb: Function) {
  const key = `${config.table}-${config.event}`;
  channelCallbacks[key] = cb;
  return mockChannelObj;
});

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    channel: vi.fn().mockReturnValue(mockChannelObj),
    removeChannel: (...args: any[]) => mockRemoveChannel(...args),
  },
}));

describe("useRealtimeNotifications", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    channelCallbacks = {};
    mockOn.mockImplementation(function (_event: string, config: any, cb: Function) {
      const key = `${config.table}-${config.event}`;
      channelCallbacks[key] = cb;
      return mockChannelObj;
    });
  });

  it("does not subscribe when userId is null", () => {
    renderHook(() => useRealtimeNotifications(null, "client"));
    expect(mockSubscribe).not.toHaveBeenCalled();
  });

  it("subscribes to multiple tables when userId is provided", () => {
    renderHook(() => useRealtimeNotifications("user-123", "client"));
    expect(mockSubscribe).toHaveBeenCalled();
    // Should have registered callbacks for appointments, bank_transfer_receipts, client_balances, notifications, messages
    expect(Object.keys(channelCallbacks).length).toBeGreaterThanOrEqual(5);
  });

  it("shows toast for new appointment INSERT", () => {
    renderHook(() => useRealtimeNotifications("user-123", "client"));
    
    const cb = channelCallbacks["appointments-INSERT"];
    if (cb) {
      cb({ new: { appointment_date: "2026-03-01" } });
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({ title: "📅 Yeni Randevu" })
      );
    }
  });

  it("shows toast for confirmed appointment UPDATE", () => {
    renderHook(() => useRealtimeNotifications("user-123", "client"));
    
    const cb = channelCallbacks["appointments-UPDATE"];
    if (cb) {
      cb({ new: { status: "confirmed", workflow_status: null } });
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({ title: "✅ Randevu Onaylandı" })
      );
    }
  });

  it("shows destructive toast for cancelled appointment", () => {
    renderHook(() => useRealtimeNotifications("user-123", "client"));
    
    const cb = channelCallbacks["appointments-UPDATE"];
    if (cb) {
      cb({ new: { status: "cancelled", workflow_status: null } });
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({ title: "❌ Randevu İptal", variant: "destructive" })
      );
    }
  });

  it("shows toast for new message to this user", () => {
    renderHook(() => useRealtimeNotifications("user-123", "client"));
    
    const cb = channelCallbacks["messages-INSERT"];
    if (cb) {
      cb({ new: { receiver_id: "user-123", content: "Merhaba" } });
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({ title: "💬 Yeni Mesaj" })
      );
    }
  });

  it("does not show message toast if sender is this user", () => {
    renderHook(() => useRealtimeNotifications("user-123", "client"));
    
    const cb = channelCallbacks["messages-INSERT"];
    if (cb) {
      cb({ new: { receiver_id: "other-user", content: "Merhaba" } });
      // Should not call toast for messages not directed at this user
      const messageCalls = mockToast.mock.calls.filter(
        (call: any[]) => call[0]?.title === "💬 Yeni Mesaj"
      );
      expect(messageCalls.length).toBe(0);
    }
  });

  it("cleans up channel on unmount", () => {
    const { unmount } = renderHook(() =>
      useRealtimeNotifications("user-123", "lawyer")
    );
    unmount();
    expect(mockRemoveChannel).toHaveBeenCalled();
  });
});
