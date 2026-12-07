// Firebase settings that turn on sign-in and cloud-saved progress.
// Paste the config object from Firebase console → Project settings → Your apps → Web app.
// These values are public by design. Access is protected by the rules in firestore.rules.
// Leave it as null to run without sign-in (progress saved in each browser only).
window.APTI_FIREBASE = null;
/* Example:
window.APTI_FIREBASE = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef"
};
*/
