import '../styles/globals.css';
import Head from 'next/head';
import { useEffect } from 'react';
import { db } from '../lib/db';
import { checkSymptoms } from '../lib/api';
import { decryptData } from '../lib/crypto'; // Phase 8: Import decryption

export default function App({ Component, pageProps }) {

  useEffect(() => {
    // --- Background Sync Logic (Phase 3 & 8) ---
    const syncOfflineData = async () => {
      if (!navigator.onLine) return;

      try {
        // Find all encrypted records that haven't been synced yet
        const pendingRecords = await db.pendingTriage.where({ synced: 0 }).toArray();
        
        if (pendingRecords.length === 0) return;

        console.log(`Found ${pendingRecords.length} offline records. Decrypting and syncing...`);

        for (const record of pendingRecords) {
          try {
            // Decrypt the data before sending it to the server
            const rawSymptoms = decryptData(record.transcribedText);
            const rawAbha = decryptData(record.abha_id);
            
            // Send to FastAPI
            await checkSymptoms(rawAbha, rawSymptoms);
            
            // Mark as synced (1) in IndexedDB
            await db.pendingTriage.update(record.id, { synced: 1 });
            console.log(`Successfully synced record ${record.id}`);
          } catch (error) {
            console.error(`Failed to sync record ${record.id}:`, error);
          }
        }
      } catch (err) {
        console.error("Database sync error:", err);
      }
    };

    window.addEventListener('online', syncOfflineData);
    syncOfflineData(); // Try to sync on load

    return () => window.removeEventListener('online', syncOfflineData);
  }, []);

  return (
    <>
      {/* Phase 1: PWA Manifest */}
      <Head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#2563eb" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}