/**
 * MechaLabs WebSocket Manager — Singleton.
 *
 * Protocol:
 *   Connect:  ws://<host>/ws?token=<accessToken>
 *   → Server: { type: "subscribe",   deviceId: string }
 *   → Server: { type: "unsubscribe" }
 *   ← Server: { type: "telemetry.updated" | "device.status" | "command.updated", deviceId, data }
 *
 * Usage:
 *   wsManager.connect(token)
 *   wsManager.subscribe("device-id")
 *   wsManager.on("telemetry.updated", handler)
 *   wsManager.off("telemetry.updated", handler)
 *   wsManager.disconnect()
 */

export type WSEventType = "telemetry.updated" | "device.status" | "command.updated";

export interface WSEvent {
  type: WSEventType;
  deviceId: string;
  data: unknown;
}

export type WSConnectionStatus = "disconnected" | "connecting" | "connected" | "error";

type EventHandler = (event: WSEvent) => void;
type StatusHandler = (status: WSConnectionStatus) => void;

const WS_BASE_URL =
  process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:3001/ws";

const RECONNECT_DELAY_MS = 3000;
const MAX_RECONNECT_ATTEMPTS = 5;
const PING_INTERVAL_MS = 25000;

class WebSocketManager {
  private ws: WebSocket | null = null;
  private token: string | null = null;
  private subscribedDevices: Set<string> = new Set();

  private status: WSConnectionStatus = "disconnected";
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private intentionalClose = false;

  // Event listeners
  private eventListeners: Map<WSEventType, Set<EventHandler>> = new Map();
  private statusListeners: Set<StatusHandler> = new Set();

  // ── Connection ────────────────────────────────────────────────────────────

  connect(token: string): void {
    this.token = token;
    this.intentionalClose = false;
    this.reconnectAttempts = 0;
    this._open();
  }

  disconnect(): void {
    this.intentionalClose = true;
    this._clearTimers();
    this.subscribedDevices.clear();
    if (this.ws) {
      this.ws.close(1000, "Client disconnect");
      this.ws = null;
    }
    this._setStatus("disconnected");
  }

  // ── Subscribe / Unsubscribe ───────────────────────────────────────────────

  subscribe(deviceId: string): void {
    this.subscribedDevices.add(deviceId);
    if (this.status === "connected") {
      this._send({ type: "subscribe", deviceId });
    }
    // If not connected yet, will re-subscribe on reconnect
  }

  unsubscribe(deviceId: string): void {
    this.subscribedDevices.delete(deviceId);
    if (this.status === "connected") {
      this._send({ type: "unsubscribe" });
    }
  }

  // ── Event listeners ───────────────────────────────────────────────────────

  on(type: WSEventType, handler: EventHandler): void {
    if (!this.eventListeners.has(type)) {
      this.eventListeners.set(type, new Set());
    }
    this.eventListeners.get(type)!.add(handler);
  }

  off(type: WSEventType, handler: EventHandler): void {
    this.eventListeners.get(type)?.delete(handler);
  }

  onStatusChange(handler: StatusHandler): void {
    this.statusListeners.add(handler);
    // Immediately fire with current status
    handler(this.status);
  }

  offStatusChange(handler: StatusHandler): void {
    this.statusListeners.delete(handler);
  }

  getStatus(): WSConnectionStatus {
    return this.status;
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  private _open(): void {
    if (!this.token) return;
    if (this.ws?.readyState === WebSocket.OPEN) return;

    this._setStatus("connecting");

    const url = `${WS_BASE_URL}?token=${encodeURIComponent(this.token)}`;

    try {
      this.ws = new WebSocket(url);
    } catch {
      this._setStatus("error");
      this._scheduleReconnect();
      return;
    }

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      this._setStatus("connected");

      // Re-subscribe to all tracked devices
      this.subscribedDevices.forEach((deviceId) => {
        this._send({ type: "subscribe", deviceId });
      });

      // Keepalive ping
      this._startPing();
    };

    this.ws.onmessage = (event) => {
      try {
        const msg: WSEvent = JSON.parse(event.data as string);
        this.eventListeners.get(msg.type)?.forEach((h) => h(msg));
      } catch {
        // ignore malformed messages
      }
    };

    this.ws.onclose = (event) => {
      this._clearTimers();
      if (this.intentionalClose || event.code === 1008) {
        // 1008 = policy violation (auth failed)
        this._setStatus("disconnected");
      } else {
        this._setStatus("error");
        this._scheduleReconnect();
      }
    };

    this.ws.onerror = () => {
      this._setStatus("error");
    };
  }

  private _send(msg: object): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  private _scheduleReconnect(): void {
    if (this.intentionalClose) return;
    if (this.reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
      this._setStatus("error");
      return;
    }
    this.reconnectAttempts++;
    const delay = RECONNECT_DELAY_MS * this.reconnectAttempts;
    this.reconnectTimer = setTimeout(() => this._open(), delay);
  }

  private _startPing(): void {
    this._clearPing();
    this.pingTimer = setInterval(() => {
      // WebSocket browser API has no ping frame support;
      // sending a keepalive noop instead
      if (this.ws?.readyState === WebSocket.OPEN) {
        // noop — server will detect disconnect on its own
      }
    }, PING_INTERVAL_MS);
  }

  private _clearPing(): void {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private _clearTimers(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this._clearPing();
  }

  private _setStatus(status: WSConnectionStatus): void {
    if (this.status === status) return;
    this.status = status;
    this.statusListeners.forEach((h) => h(status));
  }
}

// ─── Export singleton ────────────────────────────────────────────────────────

export const wsManager = new WebSocketManager();
