import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const WS_URL = `${import.meta.env.VITE_BACKEND_API_URL}/api/order/query-status-web-socket/v1`;

class OrderStatusWebSocketService {
  constructor({
    onConnect,
    onDisconnect,
    onError,
    onDebug,
    heartbeatIncoming = 5000,
    heartbeatOutgoing = 5000,
  } = {}) {
    this.client = null;

    // Active subscriptions: topic -> { callbacks: Set<Function>, subscription: StompSubscription | null, creating: boolean }
    this.subscriptions = new Map();

    // Pending subscriptions: topic -> Set<Function>
    this.pendingSubscriptions = new Map();

    // Connection state
    this.isConnected = false;
    this.isConnecting = false;

    // Reconnect control
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 10;
    this.baseReconnectDelay = 5000;

    // Event callbacks
    this.onConnect = onConnect;
    this.onDisconnect = onDisconnect;
    this.onError = onError;
    this.onDebug = onDebug;

    // Heartbeats
    this.heartbeatIncoming = heartbeatIncoming;
    this.heartbeatOutgoing = heartbeatOutgoing;
  }

  connect() {
    if (this.client?.active || this.isConnecting) return;

    this.isConnecting = true;
    this._debug('Connecting to WebSocket...');

    this.client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      debug: (msg) => this._debug(msg),
      reconnectDelay: 0,
      heartbeatIncoming: this.heartbeatIncoming,
      heartbeatOutgoing: this.heartbeatOutgoing,

      onConnect: () => {
        this.isConnected = true;
        this.isConnecting = false;
        this.reconnectAttempts = 0;

        this._debug('WebSocket connected');
        this.onConnect?.();

        // Resubscribe active topics safely
        this.subscriptions.forEach((entry, topic) => {
          this._createSubscription(topic, entry);
        });

        // Process pending subscriptions
        this.pendingSubscriptions.forEach((callbacks, topic) => {
          let entry = this.subscriptions.get(topic);
          if (!entry) {
            entry = { callbacks: new Set(), subscription: null, creating: false };
            this.subscriptions.set(topic, entry);
          }
          callbacks.forEach(cb => entry.callbacks.add(cb));
          this._createSubscription(topic, entry);
        });
        this.pendingSubscriptions.clear();
      },

      onWebSocketClose: () => {
        this.isConnected = false;
        this.isConnecting = false;
        this.onDisconnect?.();
        this._debug('WebSocket closed');

        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          const delay = Math.min(
            this.baseReconnectDelay * 2 ** (this.reconnectAttempts - 1),
            60000
          ) + Math.random() * 1000; // jitter
          this._debug(`Attempting to reconnect in ${Math.round(delay)}ms...`);
          setTimeout(() => this.connect(), delay);
        } else {
          this._debug('Maximum reconnect attempts reached.');
        }
      },

      onStompError: (frame) => {
        const errMsg = frame.headers['message'] || 'Unknown STOMP error';
        this._debug(`Broker error: ${errMsg}`);
        this.onError?.(new Error(errMsg));
      },

      onWebSocketError: (error) => {
        this._debug(`WebSocket transport error: ${error}`);
        this.onError?.(error);
      },
    });

    this.client.activate();
  }

  // For debugging only. Should not be used in production
  _debug(msg) {
    //if (this.onDebug) this.onDebug(msg);
    //else console.log('[OrderStatusWS]', msg);
  }

  _createSubscription(topic, entry) {
    if (entry.creating || entry.subscription) return;
    entry.creating = true;

    try {
      entry.subscription = this.client.subscribe(topic, (message) => {
        let data;
        try {
          data = JSON.parse(message.body);
        } catch (e) {
          this._debug(`Invalid JSON for topic ${topic}: ${e}`);
          return;
        }

        entry.callbacks.forEach((cb) => {
          try {
            cb(data);
          } catch (err) {
            this._debug(`Callback error for topic ${topic}: ${err}`);
          }
        });
      });
      this._debug(`Subscribed to topic ${topic}`);
    } catch (err) {
      this._debug(`Failed to subscribe to topic ${topic}: ${err}`);
    } finally {
      entry.creating = false;
    }
  }

  _subscribe(topic, callback) {
    let entry = this.subscriptions.get(topic);
    if (!entry) {
      entry = { callbacks: new Set(), subscription: null, creating: false };
      this.subscriptions.set(topic, entry);
    }
    entry.callbacks.add(callback);

    if (!this.isConnected) {
      let pendingSet = this.pendingSubscriptions.get(topic);
      if (!pendingSet) {
        pendingSet = new Set();
        this.pendingSubscriptions.set(topic, pendingSet);
      }
      pendingSet.add(callback);
      this.connect();
      return;
    }

    this._createSubscription(topic, entry);
  }

  subscribeToOrderStatus(orderId, callback) {
    const topic = `/topic/order-status/${orderId}`;
    this._subscribe(topic, callback);
  }

  subscribeOnce(orderId, callback) {
    const wrapper = (data) => {
      callback(data);
      this.unsubscribeFromOrderStatus(orderId, wrapper);
    };
    this.subscribeToOrderStatus(orderId, wrapper);
  }

  unsubscribeFromOrderStatus(orderId, callback) {
    const topic = `/topic/order-status/${orderId}`;

    const pendingSet = this.pendingSubscriptions.get(topic);
    if (pendingSet) {
      pendingSet.delete(callback);
      if (!pendingSet.size) this.pendingSubscriptions.delete(topic);
    }

    const entry = this.subscriptions.get(topic);
    if (!entry) return;

    entry.callbacks.delete(callback);

    if (!entry.callbacks.size) {
      try {
        entry.subscription?.unsubscribe();
      } catch {}
      this.subscriptions.delete(topic);
      this._debug(`Unsubscribed from topic ${topic}`);
    }
  }

  async disconnect({ clearSubscriptions = false } = {}) {
    if (!this.client) return;

    this.client.reconnectDelay = 0;
    for (const entry of this.subscriptions.values()) {
      try {
        entry.subscription?.unsubscribe();
      } catch {}
    }

    try {
      await this.client.deactivate();
    } catch {}

    this.client = null;
    this.isConnected = false;
    this.isConnecting = false;

    if (clearSubscriptions) {
      this.subscriptions.clear();
      this.pendingSubscriptions.clear();
    }

    this._debug('WebSocket disconnected');
  }
}

const orderStatusWebSocketService = new OrderStatusWebSocketService();
export default orderStatusWebSocketService;
