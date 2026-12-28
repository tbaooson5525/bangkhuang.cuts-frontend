import notificationApi from "@/api/notificationApi";

export type PushState = "unsupported" | "off" | "on" | "denied";

const supported = () =>
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;

const register = () =>
  navigator.serviceWorker
    .register("/sw.js")
    .then(() => navigator.serviceWorker.ready);

const toBytes = (b64: string) =>
  Uint8Array.from(atob(b64.replace(/-/g, "+").replace(/_/g, "/")), (c) =>
    c.charCodeAt(0),
  );

export async function getPushState(): Promise<PushState> {
  if (!supported()) return "unsupported";
  if (Notification.permission === "denied") return "denied";
  const sub = await (await register()).pushManager.getSubscription();
  if (!sub || Notification.permission !== "granted") return "off";
  await notificationApi.subscribe(sub.toJSON()); // đồng bộ lại với server
  return "on";
}

export async function enablePush(): Promise<PushState> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted")
    return permission === "denied" ? "denied" : "off";
  const reg = await register();
  const { data } = await notificationApi.getPublicKey();
  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: toBytes(data.publicKey),
  });
  await notificationApi.subscribe(sub.toJSON());
  return "on";
}

export async function disablePush() {
  if (!supported()) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return;
  await notificationApi.unsubscribe(sub.endpoint);
  await sub.unsubscribe();
}
