import CryptoJS from 'crypto-js';

// In a production app, this key would be derived from the user's PIN or securely stored in the device keychain.
// For this hackathon, we use a hardcoded secret.
const SECRET_KEY = "HealthOne_Secure_Rural_Key_2027";

export const encryptData = (text) => {
  if (!text) return "";
  return CryptoJS.AES.encrypt(text, SECRET_KEY).toString();
};

export const decryptData = (ciphertext) => {
  if (!ciphertext) return "";
  const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
};