
import { SavedRecord, Order, WeChatUser } from '../types';

const STORAGE_KEYS = {
  RECORDS: 'tcm_ai_records',
  ORDERS: 'tcm_ai_orders',
  WECHAT_USER: 'tcm_wechat_user'
};

export const saveRecord = (record: SavedRecord) => {
  const existing = getRecords();
  const updated = [record, ...existing];
  localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(updated));
};

export const getRecords = (): SavedRecord[] => {
  const data = localStorage.getItem(STORAGE_KEYS.RECORDS);
  return data ? JSON.parse(data) : [];
};

export const getRecordById = (id: string): SavedRecord | undefined => {
  const records = getRecords();
  return records.find(r => r.id === id);
};

export const saveOrder = (order: Order) => {
  const existing = getOrders();
  const updated = [order, ...existing];
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
};

export const getOrders = (): Order[] => {
  const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
  return data ? JSON.parse(data) : [];
};

export const getWeChatUser = (): WeChatUser | null => {
  const data = localStorage.getItem(STORAGE_KEYS.WECHAT_USER);
  return data ? JSON.parse(data) : null;
};

export const saveWeChatUser = (user: WeChatUser) => {
  localStorage.setItem(STORAGE_KEYS.WECHAT_USER, JSON.stringify(user));
};

export const clearWeChatUser = () => {
  localStorage.removeItem(STORAGE_KEYS.WECHAT_USER);
};
