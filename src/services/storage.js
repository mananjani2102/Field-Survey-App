import AsyncStorage from "@react-native-async-storage/async-storage";

export async function getItem(key) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function setItem(key, value) {
  try {
    const serialized = JSON.stringify(value);
    await AsyncStorage.setItem(key, serialized);
  } catch {}
}

export async function removeItem(key) {
  try {
    await AsyncStorage.removeItem(key);
  } catch {}
}

export async function clearAll() {
  try {
    await AsyncStorage.clear();
  } catch {}
}
