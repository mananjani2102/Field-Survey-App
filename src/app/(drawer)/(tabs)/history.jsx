import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";
import { AppHeader } from "@/components/AppHeader";
import { EmptyState } from "@/components/EmptyState";
import { BenchmarkDisc } from "@/components/BenchmarkDisc";
import { useSurveys } from "@/providers/SurveyProvider";
import { getPriorityColor, PRIORITIES } from "@/constants/priorities";
import { formatDate } from "@/utils/date";
import { ActionSheetModal } from "@/components/ActionSheetModal";

const FILTER_OPTIONS = ["All", ...PRIORITIES];

const HistoryRow = React.memo(function HistoryRow({
  survey,
  onPress,
  onDelete,
}) {
  const { theme } = useTheme();
  const { colors, spacing, typeScale, radii } = theme;
  const priorityColor = getPriorityColor(survey.priority, colors);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.row,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: radii.lg,
          padding: spacing.md,
          marginBottom: spacing.sm,
        },
      ]}
      accessibilityLabel={`View survey: ${survey.siteName}`}
    >
      {}
      {survey.photoUri ? (
        <Image
          source={{ uri: survey.photoUri }}
          style={[styles.thumbnail, { borderRadius: radii.sm }]}
        />
      ) : (
        <View
          style={[
            styles.thumbnail,
            {
              borderRadius: radii.sm,
              backgroundColor: colors.card,
              alignItems: "center",
              justifyContent: "center",
            },
          ]}
        >
          <Feather name="image" size={18} color={colors.textSecondary} />
        </View>
      )}

      {}
      <View style={[styles.rowContent, { marginLeft: spacing.md }]}>
        <View style={styles.rowHeader}>
          <Text
            style={{
              color: colors.textPrimary,
              fontFamily: typeScale.body.fontFamily,
              fontSize: typeScale.body.fontSize,
              flex: 1,
            }}
            numberOfLines={1}
          >
            {survey.siteName}
          </Text>
          <BenchmarkDisc size={10} color={priorityColor} filled />
        </View>
        <Text
          style={{
            color: colors.textSecondary,
            fontFamily: typeScale.caption.fontFamily,
            fontSize: typeScale.caption.fontSize,
            marginTop: 2,
          }}
          numberOfLines={1}
        >
          {survey.clientName}
        </Text>
        <Text
          style={{
            color: colors.textSecondary,
            fontFamily: typeScale.data.fontFamily,
            fontSize: 11,
            letterSpacing: typeScale.data.letterSpacing,
            marginTop: spacing.xs,
          }}
        >
          {formatDate(survey.date)}
        </Text>
      </View>

      {}
      <TouchableOpacity
        onPress={onDelete}
        style={styles.deleteBtn}
        accessibilityLabel={`Delete survey: ${survey.siteName}`}
      >
        <Feather name="trash-2" size={18} color={colors.danger} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
});

export default function HistoryScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { colors, spacing, typeScale, radii } = theme;
  const { surveys, deleteSurvey } = useSurveys();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [targetSurvey, setTargetSurvey] = useState(null);

  const filteredSurveys = useMemo(() => {
    let result = surveys;

    if (activeFilter !== "All") {
      result = result.filter((s) => s.priority === activeFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          (s.siteName || "").toLowerCase().includes(q) ||
          (s.clientName || "").toLowerCase().includes(q),
      );
    }
    return result;
  }, [surveys, activeFilter, searchQuery]);

  const handleDeletePress = useCallback((survey) => {
    setTargetSurvey(survey);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (targetSurvey?.id) {
      deleteSurvey(targetSurvey.id);
      setTargetSurvey(null);
    }
  }, [targetSurvey, deleteSurvey]);

  const renderItem = useCallback(
    ({ item }) => (
      <HistoryRow
        survey={item}
        onPress={() => router.push(`/survey/${item.id}`)}
        onDelete={() => handleDeletePress(item)}
      />
    ),
    [router, handleDeletePress],
  );

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <AppHeader title="Survey History" />

      {}
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
        <View
          style={[
            styles.searchWrapper,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: radii.md,
              paddingHorizontal: spacing.md,
            },
          ]}
        >
          <Feather name="search" size={18} color={colors.textSecondary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by site or client..."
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
        </View>

        {}
        <View
          style={[styles.filterRow, { marginTop: spacing.md, gap: spacing.sm }]}
        >
          {FILTER_OPTIONS.map((option) => {
            const isActive = activeFilter === option;
            const chipColor =
              option === "All"
                ? colors.primary
                : getPriorityColor(option, colors);

            return (
              <TouchableOpacity
                key={option}
                onPress={() => setActiveFilter(option)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isActive
                      ? chipColor + "20"
                      : colors.card,
                    borderColor: isActive ? chipColor : colors.border,
                    borderRadius: radii.sm,
                    paddingHorizontal: spacing.md,
                    paddingVertical: spacing.sm,
                  },
                ]}
                accessibilityRole="radio"
                accessibilityState={{ selected: isActive }}
              >
                <Text
                  style={{
                    color: isActive ? chipColor : colors.textSecondary,
                    fontFamily: typeScale.label.fontFamily,
                    fontSize: typeScale.label.fontSize,
                  }}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {}
      {filteredSurveys.length === 0 ? (
        <EmptyState
          title="No Surveys Found"
          message={
            searchQuery || activeFilter !== "All"
              ? "Try different search terms or filters"
              : "Complete your first survey to see it here"
          }
          actionLabel={
            searchQuery || activeFilter !== "All"
              ? "Clear Filters"
              : "New Survey"
          }
          onAction={() => {
            if (searchQuery || activeFilter !== "All") {
              setSearchQuery("");
              setActiveFilter("All");
            } else {
              router.push("/(drawer)/(tabs)/new-survey");
            }
          }}
        />
      ) : (
        <FlatList
          data={filteredSurveys}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{
            padding: spacing.lg,
            paddingBottom: spacing.xxxl,
          }}
          showsVerticalScrollIndicator={false}
        />
      )}

      <ActionSheetModal
        visible={!!targetSurvey}
        onClose={() => setTargetSurvey(null)}
        title="Delete Survey?"
        subtitle={targetSurvey ? `Are you sure you want to delete "${targetSurvey.siteName}"?` : ""}
        options={[
          {
            label: "Delete Survey",
            subtitle: "Permanently delete this survey record",
            icon: "trash-2",
            destructive: true,
            onPress: handleConfirmDelete,
          },
        ]}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    height: 44,
  },
  searchInput: { flex: 1, height: 44 },
  filterRow: { flexDirection: "row", flexWrap: "wrap" },
  filterChip: { borderWidth: 1, minHeight: 36 },
  row: { flexDirection: "row", alignItems: "center", borderWidth: 1 },
  thumbnail: { width: 48, height: 48 },
  rowContent: { flex: 1 },
  rowHeader: { flexDirection: "row", alignItems: "center" },
  deleteBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});
