import Dexie from 'dexie';

export const db = new Dexie('HealthOneOfflineDB');
db.version(1).stores({
  pendingTriage: '++id, patientName, transcribedText, riskColor, timestamp, synced',
});