import '../styles/globals.css';
import Head from 'next/head';
import { useEffect } from 'react';
import { db } from '../lib/db';
import { checkSymptoms } from '../lib/api';
import { decryptData } from '../lib/crypto';

export default function App({ Component, pageProps }) {

  useEffect(() => {
    // --- Background Sync Logic (Offline to Online) ---
    const syncOfflineData = async () => {
      // Don't try to sync if we don't have internet
      if (!navigator.onLine) return;

      try {
        // Find all encrypted records that haven't been synced yet
        const pendingRecords = await db.pendingTriage.where({ synced: 0 }).toArray();
        
        if (pendingRecords.length === 0) return;

        console.log(`Found ${pendingRecords.length} offline records. Decrypting and syncing...`);

        for (const record of pendingRecords) {
          try {
            // 1. Decrypt the data
            const rawSymptoms = decryptData(record.transcribedText);
            const rawAbha = decryptData(record.abha_id);
            const savedLanguage = record.language || "en"; // Retrieve saved language
            
            // 2. Send to FastAPI backend
            await checkSymptoms(rawAbha, rawSymptoms, savedLanguage);
            
            // 3. Mark as synced (1) in IndexedDB so it doesn't send again
            await db.pendingTriage.update(record.id, { synced: 1 });
            console.log(`Successfully synced record ${record.id}`);
          } catch (error) {
            console.error(`Failed to sync record ${record.id}:`, error);
            // It will remain synced: 0 and try again next time
          }
        }
      } catch (err) {
        console.error("Database sync error:", err);
      }
    };

    // Listen for the 'online' event (when phone regains connection)
    window.addEventListener('online', syncOfflineData);

    // Also try to sync on initial app load (in case they closed the browser offline)
    syncOfflineData();

    // Cleanup listener when app unmounts
    return () => window.removeEventListener('online', syncOfflineData);
  }, []);

  return (
    <>
      {/* PWA Manifest and Theme Color */}
      <Head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#2563eb" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      
      {/* Render the current page */}
      <Component {...pageProps} />
    </>
  );
}