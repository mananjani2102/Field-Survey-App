import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  Alert,
  RefreshControl,
  StyleSheet,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Contacts from "expo-contacts/legacy";
import * as Clipboard from "expo-clipboard";
import * as Linking from "expo-linking";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { EmptyState } from "@/components/EmptyState";
import { BenchmarkSpinner } from "@/components/BenchmarkDisc";
import { useSurveys } from "@/providers/SurveyProvider";
import { useNotifications } from "@/providers/NotificationProvider";
import { useRouter } from "expo-router";

const AVATAR_COLORS = ["#C9922F", "#E8603C", "#6F9A6E", "#9BA3A8", "#9B7FE8"];

function getAvatarColor(index) {
  return AVATAR_COLORS[index % AVATAR_COLORS.length];
}

function getSafeString(val) {
  if (typeof val === "string") return val.trim();
  if (typeof val === "number") return String(val);
  return "";
}

function getContactDisplayName(c) {
  if (!c) return "Unnamed Contact";
  const name = getSafeString(c.name);
  if (name) return name;

  const first = getSafeString(c.firstName);
  const last = getSafeString(c.lastName);
  const combined = [first, last].filter(Boolean).join(" ");
  if (combined) return combined;

  const company = getSafeString(c.company);
  if (company) return company;

  if (c.phoneNumbers && Array.isArray(c.phoneNumbers) && c.phoneNumbers.length > 0) {
    const num = getSafeString(c.phoneNumbers[0]?.number);
    if (num) return num;
  }

  return "Unnamed Contact";
}

function getContactPhoneNumber(c) {
  if (!c || !c.phoneNumbers || !Array.isArray(c.phoneNumbers)) return null;
  for (let i = 0; i < c.phoneNumbers.length; i++) {
    const num = getSafeString(c.phoneNumbers[i]?.number);
    if (num) return num;
  }
  return null;
}

const ContactRow = React.memo(function ContactRow({
  contact,
  index,
  onSelect,
  onCopy,
  colors,
  spacing,
  typeScale,
  radii,
}) {
  const displayName = getSafeString(contact?.name) || "Contact";
  const initial = displayName.charAt(0).toUpperCase() || "?";
  const avatarColor = getAvatarColor(index);
  const phoneNumber = getSafeString(contact?.phoneNumber);

  return (
    <TouchableOpacity
      onPress={() => onSelect(contact)}
      activeOpacity={0.7}
      style={[
        styles.contactRow,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: radii.lg,
          padding: spacing.md,
          marginBottom: spacing.sm,
        },
      ]}
      accessibilityLabel={`Select contact: ${displayName}`}
    >
      <View
        style={[
          styles.avatar,
          {
            width: 44,
            height: 44,
            borderRadius: 22,
            borderWidth: 2,
            borderColor: avatarColor,
            backgroundColor: avatarColor + "15",
          },
        ]}
      >
        <Text
          style={{
            color: avatarColor,
            fontFamily: typeScale.label.fontFamily,
            fontSize: 18,
            fontWeight: "bold",
          }}
        >
          {initial}
        </Text>
      </View>

      <View style={[styles.contactInfo, { marginLeft: spacing.md }]}>
        <Text
          style={{
            color: colors.textPrimary,
            fontFamily: typeScale.body.fontFamily,
            fontSize: typeScale.body.fontSize,
            fontWeight: "600",
          }}
          numberOfLines={1}
        >
          {displayName}
        </Text>
        {phoneNumber ? (
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.data.fontFamily,
              fontSize: typeScale.caption.fontSize,
              letterSpacing: typeScale.data.letterSpacing,
              marginTop: 2,
            }}
          >
            {phoneNumber}
          </Text>
        ) : (
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.caption.fontFamily,
              fontSize: typeScale.caption.fontSize,
              marginTop: 2,
            }}
          >
            No phone number
          </Text>
        )}
      </View>

      {phoneNumber ? (
        <TouchableOpacity
          onPress={() => onCopy(phoneNumber)}
          style={styles.copyButton}
          accessibilityLabel={`Copy ${displayName}'s phone number`}
        >
          <Feather name="copy" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      ) : null}

      <Feather name="chevron-right" size={18} color={colors.textSecondary} style={{ marginLeft: 4 }} />
    </TouchableOpacity>
  );
});

export default function ContactsScreen() {
  const { theme } = useTheme();
  const { colors, spacing, typeScale, radii } = theme;
  const { updateDraft } = useSurveys();
  const { addNotification } = useNotifications();
  const router = useRouter();

  const [permissionGranted, setPermissionGranted] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Add Custom Contact Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newContactName, setNewContactName] = useState("");
  const [newContactPhone, setNewContactPhone] = useState("");

  const fetchRealDeviceContacts = useCallback(async () => {
    let isGranted = false;
    try {
      // 1. Check existing permission status first
      const current = await Contacts.getPermissionsAsync();
      if (current && (current.granted || current.status === "granted")) {
        isGranted = true;
      } else {
        // 2. Request permission if not already granted
        const req = await Contacts.requestPermissionsAsync();
        if (req && (req.granted || req.status === "granted")) {
          isGranted = true;
        }
      }
    } catch (err) {
      console.log("Permission check error:", err);
    }

    setPermissionGranted(isGranted);

    if (isGranted) {
      try {
        // Call without invalid field parameters so Android/iOS fetch cleanly
        const response = await Contacts.getContactsAsync();
        const rawData = response?.data || [];
        if (Array.isArray(rawData) && rawData.length > 0) {
          const mapped = rawData
            .map((c) => ({
              id: c.id ? String(c.id) : Math.random().toString(),
              name: getContactDisplayName(c),
              phoneNumber: getContactPhoneNumber(c),
            }))
            .sort((a, b) => (a.name || "").localeCompare(b.name || ""));

          setContacts(mapped);
        } else {
          setContacts([]);
        }
      } catch (fetchErr) {
        console.log("Error fetching contacts data:", fetchErr);
      }
    }
  }, []);

  useEffect(() => {
    async function init() {
      setIsLoading(true);
      await fetchRealDeviceContacts();
      setIsLoading(false);
    }
    init();
  }, [fetchRealDeviceContacts]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchRealDeviceContacts();
    setIsRefreshing(false);
  }, [fetchRealDeviceContacts]);

  const handleSelect = useCallback(
    (contact) => {
      const selectedName = getSafeString(contact?.name) || "Contact";
      const selectedPhone = getSafeString(contact?.phoneNumber);

      updateDraft({
        contact: {
          name: selectedName,
          phoneNumber: selectedPhone,
        },
      });

      addNotification({
        title: "Contact Linked",
        message: `Contact "${selectedName}" linked to survey draft.`,
        type: "profile",
      });

      Alert.alert(
        "Contact Selected",
        `"${selectedName}" ${selectedPhone ? `(${selectedPhone})` : ""} linked to survey.`,
        [
          { text: "Go to Survey", onPress: () => router.push("/(drawer)/(tabs)/new-survey") },
          { text: "OK", style: "cancel" },
        ]
      );
    },
    [updateDraft, addNotification, router],
  );

  const handleCopy = useCallback(async (phone) => {
    if (!phone) return;
    try {
      await Clipboard.setStringAsync(phone);
      Alert.alert("Copied", "Phone number copied to clipboard.");
    } catch {
      Alert.alert("Notice", "Unable to copy to clipboard.");
    }
  }, []);

  const handleAddCustomContact = () => {
    const trimmedName = newContactName.trim();
    if (!trimmedName) {
      Alert.alert("Required", "Please enter contact name.");
      return;
    }
    const created = {
      id: "custom-" + Date.now(),
      name: trimmedName,
      phoneNumber: newContactPhone.trim() || null,
    };
    setContacts((prev) => [created, ...prev]);
    setNewContactName("");
    setNewContactPhone("");
    setShowAddModal(false);

    addNotification({
      title: "Contact Added",
      message: `Added "${created.name}" to contacts list.`,
      type: "profile",
    });
  };

  const filteredContacts = useMemo(() => {
    if (!searchQuery.trim()) return contacts;
    const q = searchQuery.toLowerCase().trim();
    return contacts.filter((c) => {
      const nameStr = getSafeString(c?.name).toLowerCase();
      const phoneStr = getSafeString(c?.phoneNumber);
      return nameStr.includes(q) || phoneStr.includes(q);
    });
  }, [contacts, searchQuery]);

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <AppHeader
        title="Phone Contacts"
        rightIcon="plus"
        onRightPress={() => setShowAddModal(true)}
      />

      {/* SEARCH AND CONTROLS BAR */}
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
        <View style={[styles.searchRow, { gap: spacing.sm }]}>
          <View
            style={[
              styles.searchInputWrapper,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: radii.md,
                paddingHorizontal: spacing.md,
                flex: 1,
              },
            ]}
          >
            <Feather name="search" size={18} color={colors.textSecondary} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search contacts..."
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.searchInput,
                {
                  color: colors.textPrimary,
                  fontFamily: typeScale.body.fontFamily,
                  fontSize: typeScale.body.fontSize,
                  marginLeft: spacing.sm,
                },
              ]}
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Feather name="x" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            ) : null}
          </View>

          <TouchableOpacity
            style={[
              styles.addBtn,
              { backgroundColor: colors.primary, borderRadius: radii.md },
            ]}
            onPress={() => setShowAddModal(true)}
          >
            <Feather name="plus" size={20} color={colors.primaryForeground} />
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: spacing.sm, marginBottom: spacing.xs }}>
          <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: "600" }}>
            SELECT A CONTACT TO LINK TO SURVEY
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
            {filteredContacts.length} contacts
          </Text>
        </View>
      </View>

      {/* CONTENT / LIST */}
      {isLoading ? (
        <View style={styles.center}>
          <BenchmarkSpinner size={36} />
          <Text style={{ color: colors.textSecondary, marginTop: spacing.md }}>
            Loading device contacts...
          </Text>
        </View>
      ) : !permissionGranted && contacts.length === 0 ? (
        <View style={[styles.center, { padding: spacing.xxl }]}>
          <Feather name="users" size={48} color={colors.textSecondary} />
          <Text
            style={{
              color: colors.textPrimary,
              fontFamily: typeScale.h2.fontFamily,
              fontSize: typeScale.h2.fontSize,
              marginTop: spacing.xl,
              textAlign: "center",
            }}
          >
            Contacts Access Required
          </Text>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.body.fontFamily,
              fontSize: typeScale.body.fontSize,
              marginTop: spacing.sm,
              textAlign: "center",
              maxWidth: 280,
            }}
          >
            Allow contacts permission to view real phone contacts and link them to your field surveys.
          </Text>
          <View style={{ marginTop: spacing.xl, gap: spacing.md, width: "100%", maxWidth: 240 }}>
            <Button
              label="Allow Access"
              onPress={fetchRealDeviceContacts}
            />
            <Button
              label="Open Settings"
              onPress={() => Linking.openSettings()}
              variant="secondary"
            />
          </View>
        </View>
      ) : filteredContacts.length === 0 ? (
        <EmptyState
          title="No Contacts Found"
          message={
            searchQuery
              ? "No contacts match your search."
              : "No contacts found in your phone storage."
          }
          actionLabel={searchQuery ? "Clear Search" : "Add Contact"}
          onAction={
            searchQuery ? () => setSearchQuery("") : () => setShowAddModal(true)
          }
        />
      ) : (
        <FlatList
          data={filteredContacts}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <ContactRow
              contact={item}
              index={index}
              onSelect={handleSelect}
              onCopy={handleCopy}
              colors={colors}
              spacing={spacing}
              typeScale={typeScale}
              radii={radii}
            />
          )}
          contentContainerStyle={{
            padding: spacing.lg,
            paddingBottom: spacing.xxxl,
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
        />
      )}

      {/* ADD CONTACT MODAL */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Add Contact</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Feather name="x" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={{ gap: spacing.md, marginVertical: spacing.lg }}>
              <Input
                label="Full Name *"
                placeholder="Enter contact name"
                value={newContactName}
                onChangeText={setNewContactName}
              />
              <Input
                label="Phone Number"
                placeholder="Enter phone number"
                keyboardType="phone-pad"
                value={newContactPhone}
                onChangeText={setNewContactPhone}
              />
            </View>

            <View style={{ flexDirection: "row", gap: spacing.md }}>
              <View style={{ flex: 1 }}>
                <Button
                  label="Cancel"
                  variant="secondary"
                  onPress={() => setShowAddModal(false)}
                  fullWidth
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  label="Save"
                  onPress={handleAddCustomContact}
                  fullWidth
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  searchRow: { flexDirection: "row", alignItems: "center" },
  searchInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    height: 44,
  },
  searchInput: { flex: 1, height: 44 },
  addBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  contactRow: { flexDirection: "row", alignItems: "center", borderWidth: 1 },
  avatar: { alignItems: "center", justifyContent: "center" },
  contactInfo: { flex: 1 },
  copyButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
});
