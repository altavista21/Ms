import { collection, getDocs, addDoc } from "firebase/firestore";
import { db, IS_DEMO_MODE } from "./firebase";

// Wrap any promise with a timeout — prevents silent Firestore hangs
const withTimeout = (promise, ms = 6000) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Timeout after ${ms}ms`)), ms)
    ),
  ]);

// ─── Dummy / seed data ───────────────────────────────────────────────────────
const DUMMY_CLASSES = [
  { name: "Kelas X-A",      grade: "X",   students: 32, subjects: 8,  color: "#4f46e5" },
  { name: "Kelas X-B",      grade: "X",   students: 30, subjects: 8,  color: "#7c3aed" },
  { name: "Kelas XI-IPA",   grade: "XI",  students: 28, subjects: 9,  color: "#0891b2" },
  { name: "Kelas XI-IPS",   grade: "XI",  students: 26, subjects: 7,  color: "#059669" },
  { name: "Kelas XII-IPA",  grade: "XII", students: 24, subjects: 9,  color: "#d97706" },
  { name: "Kelas XII-IPS",  grade: "XII", students: 25, subjects: 7,  color: "#e11d48" },
];

const DUMMY_MATERIALS = [
  { title: "Pengantar Aljabar Linear",    class: "Kelas X-A",    subject: "Matematika",  createdAt: "2025-01-10" },
  { title: "Hukum Newton I–III",          class: "Kelas XI-IPA", subject: "Fisika",      createdAt: "2025-01-12" },
  { title: "Sistem Periodik Unsur",        class: "Kelas XI-IPA", subject: "Kimia",       createdAt: "2025-01-14" },
  { title: "Revolusi Industri",            class: "Kelas XII-IPS",subject: "Sejarah",     createdAt: "2025-01-15" },
  { title: "Trigonometri Dasar",           class: "Kelas X-B",    subject: "Matematika",  createdAt: "2025-01-18" },
  { title: "Sel dan Organel",              class: "Kelas XI-IPA", subject: "Biologi",     createdAt: "2025-01-20" },
];

const DUMMY_ASSIGNMENTS = [
  { title: "Latihan Soal Aljabar",        class: "Kelas X-A",    dueDate: "2025-02-15", status: "active",  submissions: 18, total: 32 },
  { title: "Laporan Praktikum Fisika",     class: "Kelas XI-IPA", dueDate: "2025-02-18", status: "active",  submissions: 10, total: 28 },
  { title: "Essay Revolusi Industri",      class: "Kelas XII-IPS",dueDate: "2025-02-20", status: "active",  submissions: 5,  total: 25 },
  { title: "Kuis Trigonometri",            class: "Kelas X-B",    dueDate: "2025-01-30", status: "grading", submissions: 30, total: 30 },
  { title: "Laporan Praktikum Kimia",      class: "Kelas XI-IPA", dueDate: "2025-01-25", status: "grading", submissions: 28, total: 28 },
];

// ─── Internal helper ─────────────────────────────────────────────────────────
const fetchOrSeed = async (collectionName, dummyData) => {
  const ref      = collection(db, collectionName);
  const snapshot = await withTimeout(getDocs(ref));

  if (!snapshot.empty) {
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  }

  // Collection is empty → seed with dummy data (runs only once)
  const inserted = [];
  for (const item of dummyData) {
    const docRef = await addDoc(ref, item);
    inserted.push({ id: docRef.id, ...item });
  }
  return inserted;
};

// ─── Public API ───────────────────────────────────────────────────────────────
export const getClasses = async () => {
  if (IS_DEMO_MODE) return DUMMY_CLASSES;
  try {
    return await fetchOrSeed("classes", DUMMY_CLASSES);
  } catch (err) {
    console.warn("[LMS] Firestore unavailable, using dummy classes:", err.message);
    return DUMMY_CLASSES;
  }
};

export const getMaterials = async () => {
  if (IS_DEMO_MODE) return DUMMY_MATERIALS;
  try {
    return await fetchOrSeed("materials", DUMMY_MATERIALS);
  } catch (err) {
    console.warn("[LMS] Firestore unavailable, using dummy materials:", err.message);
    return DUMMY_MATERIALS;
  }
};

export const getAssignments = async () => {
  if (IS_DEMO_MODE) return DUMMY_ASSIGNMENTS;
  try {
    return await fetchOrSeed("assignments", DUMMY_ASSIGNMENTS);
  } catch (err) {
    console.warn("[LMS] Firestore unavailable, using dummy assignments:", err.message);
    return DUMMY_ASSIGNMENTS;
  }
};
