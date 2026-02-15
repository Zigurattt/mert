import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";

// Mock supabase
const mockSubscribe = vi.fn().mockReturnValue({ unsubscribe: vi.fn() });
const mockOn = vi.fn().mockReturnValue({ subscribe: mockSubscribe });
const mockChannel = vi.fn().mockReturnValue({ on: mockOn });
const mockRemoveChannel = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    channel: (...args: any[]) => mockChannel(...args),
    removeChannel: (...args: any[]) => mockRemoveChannel(...args),
  },
}));

describe("useCaseRealtime", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset chain
    mockOn.mockReturnValue({ subscribe: mockSubscribe });
    mockChannel.mockReturnValue({ on: mockOn });
  });

  it("creates a channel subscription when enabled", () => {
    const onChange = vi.fn();
    renderHook(() =>
      useCaseRealtime({ table: "appointments", onChange, enabled: true })
    );

    expect(mockChannel).toHaveBeenCalledTimes(1);
    expect(mockOn).toHaveBeenCalledWith(
      "postgres_changes",
      expect.objectContaining({ table: "appointments", schema: "public" }),
      expect.any(Function)
    );
    expect(mockSubscribe).toHaveBeenCalled();
  });

  it("does not subscribe when disabled", () => {
    renderHook(() =>
      useCaseRealtime({ table: "appointments", enabled: false })
    );
    expect(mockChannel).not.toHaveBeenCalled();
  });

  it("includes filter in postgres_changes config", () => {
    renderHook(() =>
      useCaseRealtime({
        table: "client_balances",
        filter: "client_id=eq.123",
        enabled: true,
      })
    );

    expect(mockOn).toHaveBeenCalledWith(
      "postgres_changes",
      expect.objectContaining({
        table: "client_balances",
        filter: "client_id=eq.123",
      }),
      expect.any(Function)
    );
  });

  it("removes channel on unmount", () => {
    const { unmount } = renderHook(() =>
      useCaseRealtime({ table: "appointments", enabled: true })
    );

    unmount();
    expect(mockRemoveChannel).toHaveBeenCalled();
  });

  it("supports all declared table names", () => {
    const tables = [
      "appointments",
      "lawyer_availability",
      "lawyer_case_files",
      "case_file_steps",
      "client_balances",
      "bank_transfer_receipts",
      "installment_payments",
      "lawyer_payment_plans",
      "notifications",
      "messages",
    ] as const;

    tables.forEach((table) => {
      vi.clearAllMocks();
      mockOn.mockReturnValue({ subscribe: mockSubscribe });
      mockChannel.mockReturnValue({ on: mockOn });

      renderHook(() => useCaseRealtime({ table, enabled: true }));
      expect(mockChannel).toHaveBeenCalledTimes(1);
    });
  });

  it("invokes onInsert callback for INSERT events", () => {
    const onInsert = vi.fn();
    mockOn.mockImplementation((_event: string, _config: any, cb: Function) => {
      // Simulate INSERT event
      cb({ eventType: "INSERT", new: { id: "1" }, old: {} });
      return { subscribe: mockSubscribe };
    });

    renderHook(() =>
      useCaseRealtime({ table: "appointments", onInsert, enabled: true })
    );

    expect(onInsert).toHaveBeenCalledWith({ id: "1" });
  });

  it("invokes onUpdate callback for UPDATE events", () => {
    const onUpdate = vi.fn();
    mockOn.mockImplementation((_event: string, _config: any, cb: Function) => {
      cb({ eventType: "UPDATE", new: { id: "1", status: "confirmed" }, old: {} });
      return { subscribe: mockSubscribe };
    });

    renderHook(() =>
      useCaseRealtime({ table: "appointments", onUpdate, enabled: true })
    );

    expect(onUpdate).toHaveBeenCalledWith({ id: "1", status: "confirmed" });
  });

  it("invokes onDelete callback for DELETE events", () => {
    const onDelete = vi.fn();
    mockOn.mockImplementation((_event: string, _config: any, cb: Function) => {
      cb({ eventType: "DELETE", new: {}, old: { id: "1" } });
      return { subscribe: mockSubscribe };
    });

    renderHook(() =>
      useCaseRealtime({ table: "appointments", onDelete, enabled: true })
    );

    expect(onDelete).toHaveBeenCalledWith({ id: "1" });
  });

  it("invokes onChange for any event type", () => {
    const onChange = vi.fn();
    mockOn.mockImplementation((_event: string, _config: any, cb: Function) => {
      cb({ eventType: "INSERT", new: {}, old: {} });
      return { subscribe: mockSubscribe };
    });

    renderHook(() =>
      useCaseRealtime({ table: "notifications", onChange, enabled: true })
    );

    expect(onChange).toHaveBeenCalled();
  });
});
