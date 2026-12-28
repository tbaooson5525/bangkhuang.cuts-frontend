import { adminClient } from "./axios";

const BASE = "/admin/notifications";

const notificationApi = {
  list: () => adminClient.get(BASE),
  markAllRead: () => adminClient.patch(`${BASE}/read`),
  getPublicKey: () =>
    adminClient.get<{ publicKey: string }>(`${BASE}/public-key`),
  subscribe: (sub: PushSubscriptionJSON) =>
    adminClient.post(`${BASE}/subscriptions`, {
      endpoint: sub.endpoint,
      ...sub.keys,
    }),
  unsubscribe: (endpoint: string) =>
    adminClient.delete(`${BASE}/subscriptions`, { data: { endpoint } }),
};

export default notificationApi;
