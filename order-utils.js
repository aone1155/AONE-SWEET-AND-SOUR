// Browser binding of the order service to the real Firebase SDK (single place that touches Firestore for orders).
import { db, doc, collection, getDoc, getDocs, runTransaction, Timestamp } from './firebase-config.js';
import { createOrderService } from './order-service.js';

export const orderService = createOrderService({ db, doc, collection, getDoc, getDocs, runTransaction, Timestamp });
export { buildTrackingRecord, STATUS_LABELS, STATUS_FLOW, normalizeStatus } from './order-core.js';
