import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import fs from "fs";
import path from "path";

const firebaseConfigPath = path.join(process.cwd(), "firebase-applet-config.json");
const datastoreFilePath = path.join(process.cwd(), "src", "lib", "datastore.json");

async function main() {
  console.log("=== Syncing Firestore Cloud State to Local preview datastore.json ===");
  
  if (!fs.existsSync(firebaseConfigPath)) {
    console.error(`Firebase config file not found at: ${firebaseConfigPath}`);
    process.exit(1);
  }

  const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, "utf-8"));
  console.log(`Using Firebase Project ID: ${firebaseConfig.projectId}`);
  console.log(`Using Database ID: ${firebaseConfig.firestoreDatabaseId}`);

  const app = initializeApp(firebaseConfig);
  const firestoreDb = getFirestore(app, firebaseConfig.firestoreDatabaseId);

  try {
    console.log("Fetching documents from 'datacenter' collection...");
    const docs = await Promise.all([
      getDoc(doc(firestoreDb, "datacenter", "students")),
      getDoc(doc(firestoreDb, "datacenter", "inventory")),
      getDoc(doc(firestoreDb, "datacenter", "logs")),
      getDoc(doc(firestoreDb, "datacenter", "rooms")),
      getDoc(doc(firestoreDb, "datacenter", "game")),
      getDoc(doc(firestoreDb, "datacenter", "settings")),
      getDoc(doc(firestoreDb, "datacenter", "suggestions")),
      getDoc(doc(firestoreDb, "datacenter", "plaza"))
    ]);

    const [studentsDoc, inventoryDoc, logsDoc, roomsDoc, gameDoc, settingsDoc, suggestionsDoc, plazaDoc] = docs;

    const dbDump = {
      students: studentsDoc.exists() ? (studentsDoc.data().list || []) : [],
      inventory: inventoryDoc.exists() ? (inventoryDoc.data().list || []) : [],
      pointLogs: logsDoc.exists() ? (logsDoc.data().pointLogs || []) : [],
      gameLogs: logsDoc.exists() ? (logsDoc.data().gameLogs || []) : [],
      bingoRooms: roomsDoc.exists() ? (roomsDoc.data().rooms || []) : [],
      bingoPlayers: roomsDoc.exists() ? (roomsDoc.data().players || []) : [],
      bingoWinners: roomsDoc.exists() ? (roomsDoc.data().winners || []) : [],
      rpsRooms: roomsDoc.exists() ? (roomsDoc.data().rpsRooms || []) : [],
      omokRooms: roomsDoc.exists() ? (roomsDoc.data().omokRooms || []) : [],
      omokRecords: roomsDoc.exists() ? (roomsDoc.data().omokRecords || []) : [],
      bingoCards: gameDoc.exists() ? (gameDoc.data().cards || []) : [],
      bingoCalls: gameDoc.exists() ? (gameDoc.data().calls || []) : [],
      items: settingsDoc.exists() ? (settingsDoc.data().items || []) : [],
      gifticons: settingsDoc.exists() ? (settingsDoc.data().gifticons || []) : [],
      packages: settingsDoc.exists() ? (settingsDoc.data().packages || { sanrio_pastel: false, summer: false }) : { sanrio_pastel: false, summer: false },
      customAssetOverrides: settingsDoc.exists() ? (settingsDoc.data().customAssetOverrides || {}) : {},
      plazaBgUrl: settingsDoc.exists() ? (settingsDoc.data().plazaBgUrl || "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=1200") : "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=1200",
      groupNames: settingsDoc.exists() ? (settingsDoc.data().groupNames || ["1반", "2반", "3반", "미분류"]) : ["1반", "2반", "3반", "미분류"],
      suggestions: suggestionsDoc.exists() ? (suggestionsDoc.data().suggestions || []) : [],
      studentDesigns: suggestionsDoc.exists() ? (suggestionsDoc.data().studentDesigns || []) : [],
      blueprintTemplates: suggestionsDoc.exists() ? (suggestionsDoc.data().blueprintTemplates || []) : [],
      plazaPlayers: plazaDoc.exists() ? (plazaDoc.data().players || []) : [],
      plazaChats: plazaDoc.exists() ? (plazaDoc.data().chats || []) : [],
      plazaEmotions: plazaDoc.exists() ? (plazaDoc.data().emotions || []) : []
    };

    console.log(`Fetched ${dbDump.students.length} students, ${dbDump.items.length} items, and custom classroom configurations.`);

    // Write to src/lib/datastore.json
    fs.writeFileSync(datastoreFilePath, JSON.stringify(dbDump, null, 2), "utf-8");
    console.log(`💾 Successfully saved target datastore preview data into: ${datastoreFilePath}`);
    console.log("=== Firestore to Local sync completed successfully! ===");
  } catch (err) {
    console.error("❌ Failed to sync from cloud Firestore:", err);
    process.exit(1);
  }
}

main();
