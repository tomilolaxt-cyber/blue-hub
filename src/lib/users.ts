export interface User {
  id: string;
  username: string;
  displayName: string;
  password: string; // In production, these would be hashed and in a real DB
  role: "admin" | "user";
  online?: boolean;
}

// User database - passwords are stored here for the prototype
// In production, use proper hashing + a real database
export const users: User[] = [
  { id: "1", username: "Tomilola", displayName: "Tomilola", password: "AnneTomi2", role: "admin" },
  { id: "2", username: "Oluwatomi", displayName: "Oluwatomi", password: "Tomismart123", role: "user" },
  { id: "3", username: "Aisha", displayName: "Aisha", password: "Aisha123", role: "user" },
  { id: "4", username: "Augustine", displayName: "Augustine", password: "fraudta", role: "user" },
  { id: "5", username: "Ayomikun", displayName: "Ayomikun", password: "Water123_1", role: "user" },
  { id: "6", username: "Azuu", displayName: "Azuu", password: "WimpyKid", role: "user" },
  { id: "7", username: "Jadesola", displayName: "Jadesola", password: "Jadesola_5", role: "user" },
  { id: "8", username: "Khalid", displayName: "Khalid", password: "SilentKoji", role: "user" },
  { id: "9", username: "Oghenekome", displayName: "Oghenekome", password: "Komecool", role: "user" },
  { id: "10", username: "Michelle", displayName: "Michelle", password: "banansplash", role: "user" },
  { id: "11", username: "Mohammed", displayName: "Mohammed", password: "Sukuna_Heianan", role: "user" },
  { id: "12", username: "Nadine", displayName: "Nadine", password: "AliceorOvo", role: "user" },
  { id: "13", username: "Semilola", displayName: "Semilola", password: "Isagibruh", role: "user" },
  { id: "14", username: "Tehila", displayName: "Tehila", password: "Headgirl", role: "user" },
  { id: "15", username: "Oluwatenor", displayName: "Oluwatenor", password: "Fufu_123", role: "user" },
  { id: "16", username: "Oluwatobiloba", displayName: "Oluwatobiloba", password: "Ruler_boy", role: "user" },
  { id: "17", username: "Yani", displayName: "Yani", password: "Striker_Yani", role: "user" },
  { id: "18", username: "Zinachimdi", displayName: "Zinachimdi", password: "Zina_X", role: "user" },
  { id: "19", username: "Zuriel", displayName: "Zuriel", password: "Icecream123", role: "user" },
];

export function findUser(username: string, password: string): User | null {
  return users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password) || null;
}

export function getUserById(id: string): User | null {
  return users.find(u => u.id === id) || null;
}

export function getAllUsers(): Omit<User, "password">[] {
  return users.map(({ password, ...rest }) => rest);
}
