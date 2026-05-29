import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  doc, 
  getDocFromServer,
  query,
  limit,
  orderBy
} from "firebase/firestore";
import { SimulationConfig } from "./types";

// User provided credentials
const firebaseConfig = {
  apiKey: "AIzaSyC0Pqw_B0wAg-o8CGnnBVn5n9O7Ep5uUrU",
  authDomain: "petroflow-simulator.firebaseapp.com",
  projectId: "petroflow-simulator",
  storageBucket: "petroflow-simulator.firebasestorage.app",
  messagingSenderId: "296736834006",
  appId: "1:296736834006:web:93004162bb87d3b29e6477"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

// Enumerations and Interfaces for Skill Error-Handling
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  };
}

// Global skill error-handler to convert permissions error to readable JSON stringified error
function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null, // Client runs in guest mode without mandatory OAuth flow for basic ops
      email: null,
      emailVerified: null,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Test Connection
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration or internet connection.");
    }
  }
}

// Firestore operations for presets/saved configurations
export async function getSavedConfigs(): Promise<{ id: string; name: string; data: SimulationConfig }[]> {
  const colPath = "configs";
  try {
    const q = query(collection(db, colPath), orderBy("createdAt", "desc"), limit(20));
    const snapshot = await getDocs(q);
    const result: { id: string; name: string; data: SimulationConfig }[] = [];
    snapshot.forEach((d) => {
      if (d.id === "active_config") return; // Skip the direct auto-synced live configuration
      const data = d.data();
      result.push({
        id: d.id,
        name: data.name || "Unnamed Presets",
        data: {
          lambda: data.lambda,
          mu: data.mu,
          c: data.c,
          timeOfDay: data.timeOfDay,
          speed: data.speed,
          separateQueues: data.separateQueues,
          vipEnabled: data.vipEnabled,
          fuelPricePetrol: data.fuelPricePetrol,
          fuelPriceDiesel: data.fuelPriceDiesel,
        }
      });
    });
    return result;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, colPath);
    return [];
  }
}

export async function saveLiveConfigDirect(config: SimulationConfig): Promise<void> {
  const colPath = "configs";
  const docId = "active_config";
  try {
    await setDoc(doc(db, colPath, docId), {
      ...config,
      name: "Live Workspace Instance Sync",
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    // Fail silently so input slider interactions are never blocked or slow down the main thread
    console.warn("Direct Firebase config auto-sync warning:", err);
  }
}

export async function getLiveConfigDirect(): Promise<SimulationConfig | null> {
  const colPath = "configs";
  const docId = "active_config";
  try {
    const snap = await getDocs(query(collection(db, colPath)));
    let found: SimulationConfig | null = null;
    snap.forEach((d) => {
      if (d.id === docId) {
        const data = d.data();
        found = {
          lambda: data.lambda,
          mu: data.mu,
          c: data.c,
          timeOfDay: data.timeOfDay || "Afternoon",
          speed: data.speed || 1,
          separateQueues: !!data.separateQueues,
          vipEnabled: !!data.vipEnabled,
          fuelPricePetrol: data.fuelPricePetrol || 3.45,
          fuelPriceDiesel: data.fuelPriceDiesel || 3.90,
        };
      }
    });
    return found;
  } catch (err) {
    console.warn("Could not fetch active_config on start:", err);
    return null;
  }
}

export async function saveConfig(name: string, config: SimulationConfig): Promise<void> {
  const colPath = "configs";
  const safeId = "cfg-" + Date.now();
  try {
    await setDoc(doc(db, colPath, safeId), {
      ...config,
      name,
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${colPath}/${safeId}`);
  }
}

export async function deleteConfig(id: string): Promise<void> {
  const colPath = "configs";
  try {
    await deleteDoc(doc(db, colPath, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${colPath}/${id}`);
  }
}

// Firestore operations for saved simulation run reports
export interface SimReport {
  id: string;
  ticks: number;
  totalServed: number;
  totalArrivals: number;
  maxQueueLength: number;
  averageWaitTime: number;
  fuelSalesRevenue: number;
  config: SimulationConfig;
  createdAt: string;
}

export async function getSavedReports(): Promise<SimReport[]> {
  const colPath = "reports";
  try {
    const q = query(collection(db, colPath), orderBy("createdAt", "desc"), limit(20));
    const snapshot = await getDocs(q);
    const result: SimReport[] = [];
    snapshot.forEach((d) => {
      const data = d.data();
      result.push({
        id: d.id,
        ticks: data.ticks,
        totalServed: data.totalServed,
        totalArrivals: data.totalArrivals,
        maxQueueLength: data.maxQueueLength,
        averageWaitTime: data.averageWaitTime,
        fuelSalesRevenue: data.fuelSalesRevenue,
        config: data.config,
        createdAt: data.createdAt,
      });
    });
    return result;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, colPath);
    return [];
  }
}

export async function saveSimReport(report: Omit<SimReport, "id" | "createdAt">): Promise<void> {
  const colPath = "reports";
  const safeId = "rep-" + Date.now();
  try {
    await setDoc(doc(db, colPath, safeId), {
      ...report,
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${colPath}/${safeId}`);
  }
}

export async function deleteReport(id: string): Promise<void> {
  const colPath = "reports";
  try {
    await deleteDoc(doc(db, colPath, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${colPath}/${id}`);
  }
}

// Initial test connection execute in background
testConnection().catch(console.error);
