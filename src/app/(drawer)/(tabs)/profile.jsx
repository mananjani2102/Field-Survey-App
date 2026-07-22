import React, { useState, useCallback } from "react";
import { View, Alert, ScrollView, StyleSheet, TouchableOpacity, Image, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/theme/ThemeContext";
import { AppHeader } from "@/components/AppHeader";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useProfile } from "@/providers/ProfileProvider";
import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

import { ActionSheetModal } from "@/components/ActionSheetModal";

export default function ProfileScreen() {
  const { theme } = useTheme();
  const { colors, spacing, typeScale, radius } = theme;
  const { profile, updateProfile } = useProfile();

  const [name, setName] = useState(profile.name || "");
  const [rollNumber, setRollNumber] = useState(profile.rollNumber || "");
  const [course, setCourse] = useState(profile.course || "");
  const [college, setCollege] = useState(profile.college || "");
  const [isSaving, setIsSaving] = useState(false);
  const [showPhotoSheet, setShowPhotoSheet] = useState(false);

  const handleSave = useCallback(async () => {
    if (!name.trim() || !rollNumber.trim()) {
      Alert.alert("Missing Fields", "Name and Roll Number are required.");
      return;
    }
    setIsSaving(true);
    await updateProfile({ name, rollNumber, course, college });
    setIsSaving(false);
    Alert.alert("Saved", "Profile updated successfully.");
  }, [name, rollNumber, course, college, updateProfile]);

  const handleTakePhoto = useCallback(async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission Denied", "Camera permission is required.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
      });
      if (!result.canceled && result.assets?.[0]?.uri) {
        await updateProfile({ photoUri: result.assets[0].uri });
      }
    } catch (_err) {
      Alert.alert("Error", "Could not launch camera.");
    }
  }, [updateProfile]);

  const handleChooseGallery = useCallback(async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission Denied", "Photo library permission is required.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
      });
      if (!result.canceled && result.assets?.[0]?.uri) {
        await updateProfile({ photoUri: result.assets[0].uri });
      }
    } catch (_err) {
      Alert.alert("Error", "Could not open photo library.");
    }
  }, [updateProfile]);

  const handleRemovePhoto = useCallback(async () => {
    await updateProfile({ photoUri: null });
  }, [updateProfile]);

  const photoOptions = [
    {
      label: "Take Photo",
      subtitle: "Capture a new avatar using camera",
      icon: "camera",
      iconColor: colors.primary,
      badgeBg: colors.primary + "18",
      onPress: handleTakePhoto,
    },
    {
      label: "Choose from Gallery",
      subtitle: "Select an existing photo from storage",
      icon: "image",
      iconColor: colors.success,
      badgeBg: colors.success + "18",
      onPress: handleChooseGallery,
    },
    ...(profile.photoUri
      ? [
          {
            label: "Remove Photo",
            subtitle: "Delete current profile picture",
            icon: "trash-2",
            destructive: true,
            onPress: handleRemovePhoto,
          },
        ]
      : []),
  ];

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <AppHeader title="Profile" />
      <ScrollView
        contentContainerStyle={{
          padding: spacing.lg,
          paddingBottom: spacing.xxxl,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerBackground}>
          <View style={styles.avatarSection}>
            <TouchableOpacity onPress={() => setShowPhotoSheet(true)} activeOpacity={0.8} style={styles.avatarWrapper}>
              {profile.photoUri ? (
                <Image 
                  source={{ uri: profile.photoUri }} 
                  style={styles.avatarImage} 
                />
              ) : (
                <View style={[styles.avatarPlaceholder, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <MaterialIcons name="person" size={56} color={colors.textSecondary} />
                </View>
              )}
              
              <View style={[styles.editBadge, { backgroundColor: colors.success }]}>
                <MaterialIcons name="camera-alt" size={18} color="#FFF" />
              </View>
            </TouchableOpacity>

            <Text
              style={{
                color: colors.textPrimary,
                fontFamily: typeScale.h1.fontFamily,
                fontSize: typeScale.h1.fontSize,
                marginTop: spacing.lg,
                textAlign: "center",
                fontWeight: "600",
              }}
            >
              {profile.name || "Your Name"}
            </Text>
            <Text
              style={{
                color: colors.textSecondary,
                fontFamily: typeScale.body.fontFamily,
                fontSize: typeScale.body.fontSize,
                marginTop: spacing.xs,
              }}
            >
              {profile.rollNumber || "No Roll Number"}
            </Text>
            {profile.name ? (
              <View style={[styles.statusBadge, { backgroundColor: colors.success + '20' }]}>
                <Text style={{ color: colors.success, fontSize: 12, fontWeight: '600' }}>Active Student</Text>
              </View>
            ) : null}
          </View>
        </View>

        <Card style={{ marginTop: spacing.xl, padding: spacing.xl, borderRadius: radius?.lg || 16 }}>
          <View style={styles.sectionHeader}>
            <MaterialIcons name="person-outline" size={20} color={colors.textPrimary} />
            <Text
              style={{
                color: colors.textPrimary,
                fontFamily: typeScale.h2.fontFamily,
                fontSize: 18,
                marginLeft: spacing.sm,
              }}
            >
              Personal Details
            </Text>
          </View>
          
          <Input
            label="Full Name *"
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
          />
          <Input
            label="Roll Number *"
            value={rollNumber}
            onChangeText={setRollNumber}
            placeholder="e.g. 2024-CS-001"
          />
          
          <View style={[styles.divider, { backgroundColor: colors.border, marginVertical: spacing.md }]} />

          <View style={styles.sectionHeader}>
            <MaterialIcons name="school" size={20} color={colors.textPrimary} />
            <Text
              style={{
                color: colors.textPrimary,
                fontFamily: typeScale.h2.fontFamily,
                fontSize: 18,
                marginLeft: spacing.sm,
              }}
            >
              Academic Info
            </Text>
          </View>

          <Input
            label="Course"
            value={course}
            onChangeText={setCourse}
            placeholder="e.g. B.Tech Computer Science"
          />
          <Input
            label="College"
            value={college}
            onChangeText={setCollege}
            placeholder="Institute name"
          />
        </Card>

        <View style={{ marginTop: spacing.xl }}>
          <Button
            label="Save Changes"
            onPress={handleSave}
            loading={isSaving}
            fullWidth
          />
        </View>
      </ScrollView>

      <ActionSheetModal
        visible={showPhotoSheet}
        onClose={() => setShowPhotoSheet(false)}
        title="Profile Photo"
        subtitle="Select an option to update your picture"
        options={photoOptions}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  headerBackground: {
    paddingTop: 16,
    paddingBottom: 24,
    alignItems: 'center',
  },
  avatarSection: { 
    alignItems: "center" 
  },
  avatarWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: '#D87943',
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFF',
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
  },
  statusBadge: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  divider: {
    height: 1,
    width: '100%',
  },
});
