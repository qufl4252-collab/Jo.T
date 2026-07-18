import fs from "fs";
import path from "path";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc } from "firebase/firestore";

async function main() {
  console.log("=== [Database Diagnostics] ===");

  // 1. Check Local File
  console.log("\n1. Checking local persistent file:");
  const localPath = path.join(process.cwd(), "src", "lib", "datastore.json");
  if (fs.existsSync(localPath)) {
    try {
      const content = fs.readFileSync(localPath, "utf-8");
      const parsed = JSON.parse(content);
      const studentCount = parsed.students ? parsed.students.length : 0;
      console.log(`- Local file size: ${content.length} bytes`);
      console.log(`- Registered students in local store: ${studentCount} users`);
      if (studentCount > 0) {
        console.log("- First 5 students in local file:", parsed.students.slice(0, 5).map((s: any) => ({
          login_id: s.login_id,
          nickname: s.nickname,
          role: s.role
        })));
      }
    } catch (e: any) {
      console.log(`- Failed to read local file: ${e.message}`);
    }
  } else {
    console.log("- No local datastore.json file found.");
  }

  // 2. Check Firebase Connection Config
  console.log("\n2. Loading Firebase configuration:");
  const configPath = path.join(process.cwd(), "firebase-applet-config.json");
  if (!fs.existsSync(configPath)) {
    console.log("❌ firebase-applet-config.json matches not found!");
    return;
  }

  const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
  console.log("- Firebase Config loaded. Database ID:", config.firestoreDatabaseId);

  const firebaseApp = initializeApp(config);
  const firestoreDb = getFirestore(firebaseApp, config.firestoreDatabaseId);

  // 3. Inspect Firestore documents
  console.log("\n3. Querying Firestore DB docs:");
  try {
    const studentsSnap = await getDoc(doc(firestoreDb, "datacenter", "students"));
    if (studentsSnap.exists()) {
      const data = studentsSnap.data();
      const list = data.list || [];
      console.log(`- [datacenter/students]: Found document. List size: ${list.length}`);
      if (list.length > 0) {
        console.log("  - First 5 students in cloud document:", list.slice(0, 5).map((s: any) => ({
          id: s.id,
          login_id: s.login_id,
          nickname: s.nickname,
          role: s.role,
          group: s.group_name
        })));
      }
    } else {
      console.log("- [datacenter/students]: Document DOES NOT exist.");
    }
  } catch (e: any) {
    console.log("- Failed to read [datacenter/students]:", e.message);
  }

  try {
    const backupSnap = await getDoc(doc(firestoreDb, "datacenter", "students_backup"));
    if (backupSnap.exists()) {
      const data = backupSnap.data();
      const list = data.list || [];
      console.log(`- [datacenter/students_backup]: Found document. List size: ${list.length}`);
    } else {
      console.log("- [datacenter/students_backup]: Document DOES NOT exist.");
    }
  } catch (e: any) {
    console.log("- Failed to read [datacenter/students_backup]:", e.message);
  }

  try {
    const registrySnap = await getDoc(doc(firestoreDb, "datacenter", "backups_registry"));
    if (registrySnap.exists()) {
      const data = registrySnap.data();
      const list = data.list || [];
      console.log(`- [datacenter/backups_registry]: Found registry. Registry entries count: ${list.length}`);
      if (list.length > 0) {
        console.log("  - Backup registry items:", list.map((item: any) => ({
          id: item.id || item.snapshotId,
          createdAt: item.createdAt || item.timestamp,
          notes: item.notes || item.name,
          studentCount: item.studentCount || item.count
        })));
      }
    } else {
      console.log("- [datacenter/backups_registry]: Document DOES NOT exist.");
    }
  } catch (e: any) {
    console.log("- Failed to read [datacenter/backups_registry]:", e.message);
  }

  console.log("\n=== [Diagnostics Completed] ===");
}

main().catch(err => {
  console.error("Critical Diagnostic Error:", err);
});
