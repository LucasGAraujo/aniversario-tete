import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

function getAdminApp() {
  if (getApps().length) return getApps()[0];

  const rawAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!rawAccount) throw new Error("FIREBASE_SERVICE_ACCOUNT não configurada.");

  let serviceAccount;
  try {
    serviceAccount = JSON.parse(rawAccount);
  } catch {
    throw new Error("FIREBASE_SERVICE_ACCOUNT não contém JSON válido.");
  }

  serviceAccount.private_key = serviceAccount.private_key?.replace(/\\n/g, "\n");
  const projectId = process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id;
  if (!serviceAccount.private_key || !serviceAccount.client_email || !projectId) {
    throw new Error("A conta de serviço do Firebase está incompleta.");
  }
  if (serviceAccount.project_id && serviceAccount.project_id !== projectId) {
    throw new Error("FIREBASE_PROJECT_ID não corresponde à conta de serviço.");
  }

  return initializeApp({
    credential: cert(serviceAccount),
    projectId,
  });
}

export const adminDb = () => getFirestore(getAdminApp());
