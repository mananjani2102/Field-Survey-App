import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  Alert,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import * as Location from "expo-location";
import * as Clipboard from "expo-clipboard";
import * as Linking from "expo-linking";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/Button";
import { BenchmarkSpinner } from "@/components/BenchmarkDisc";
import { useSurveys } from "@/providers/SurveyProvider";
import { useNotifications } from "@/providers/NotificationProvider";

const GOOD_ACCURACY = 10;
const FAIR_ACCURACY = 30;
const { width: SCREEN_WIDTH } = Dimensions.get("window");

/* ──────────────────────────────────────────────────────────────
   LEAFLET MAP HTML — embedded OpenStreetMap (no API key needed)
   ────────────────────────────────────────────────────────────── */
function buildMapHtml(lat, lng, isDark) {
  const tileUrl = isDark
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
  const attribution = isDark
    ? '&copy; <a href="https://carto.com/">CARTO</a>'
    : '&copy; <a href="https://openstreetmap.org">OSM</a>';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    *{margin:0;padding:0}
    html,body,#map{width:100%;height:100%;background:${isDark ? "#1a1a2e" : "#e8e8e8"}}
    .pulse-marker{
      width:18px;height:18px;border-radius:50%;
      background:${isDark ? "#E78A53" : "#D87943"};
      border:3px solid #fff;
      box-shadow:0 0 0 6px ${isDark ? "rgba(231,138,83,0.25)" : "rgba(216,121,67,0.25)"},
                 0 2px 8px rgba(0,0,0,0.3);
    }
    .pulse-marker::after{
      content:'';position:absolute;top:-6px;left:-6px;
      width:30px;height:30px;border-radius:50%;
      background:${isDark ? "rgba(231,138,83,0.15)" : "rgba(216,121,67,0.15)"};
      animation:pulse 2s ease-out infinite;
    }
    @keyframes pulse{
      0%{transform:scale(1);opacity:0.6}
      100%{transform:scale(2.5);opacity:0}
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map',{
      zoomControl:false,
      attributionControl:true
    }).setView([${lat},${lng}],16);

    L.tileLayer('${tileUrl}',{
      maxZoom:19,
      attribution:'${attribution}'
    }).addTo(map);

    var icon = L.divIcon({
      className:'',
      html:'<div class="pulse-marker"></div>',
      iconSize:[18,18],
      iconAnchor:[9,9]
    });

    L.marker([${lat},${lng}],{icon:icon}).addTo(map)
      .bindPopup('<b>Your Location</b><br/>${lat.toFixed(6)}, ${lng.toFixed(6)}');

    L.circle([${lat},${lng}],{
      radius:40,
      color:'${isDark ? "#E78A53" : "#D87943"}',
      fillColor:'${isDark ? "#E78A53" : "#D87943"}',
      fillOpacity:0.08,
      weight:1.5,
      opacity:0.3
    }).addTo(map);
  </script>
</body>
</html>`;
}

/* ──────────────────────────────────────────────────────────────
   METRIC TILE
   ────────────────────────────────────────────────────────────── */
function MetricTile({ icon, iconColor, label, value, colors, typeScale, mono }) {
  return (
    <View
      style={[
        styles.tile,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.tileIconWrap,
          { backgroundColor: (iconColor || colors.primary) + "14" },
        ]}
      >
        <Feather name={icon} size={13} color={iconColor || colors.primary} />
      </View>
      <View style={styles.tileBody}>
        <Text
          style={[styles.tileLabel, { color: colors.textSecondary }]}
          numberOfLines={1}
        >
          {label}
        </Text>
        <Text
          style={[
            styles.tileValue,
            {
              color: colors.textPrimary,
              fontFamily: mono
                ? typeScale.data.fontFamily
                : typeScale.body.fontFamily,
              letterSpacing: mono ? 0.3 : 0,
            },
          ]}
          numberOfLines={1}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

/* ══════════════════════════════════════════════════════════════
   LOCATION SCREEN
   ══════════════════════════════════════════════════════════════ */
export default function LocationScreen() {
  const { theme } = useTheme();
  const { colors, spacing, typeScale } = theme;
  const { draft, updateDraft } = useSurveys();
  const { addNotification } = useNotifications();

  const [permissionStatus, setPermissionStatus] = useState("pending");
  const [location, setLocation] = useState(draft.location);
  const [address, setAddress] = useState(
    draft.location?.address || "Fetching address…",
  );
  const [isLoading, setIsLoading] = useState(false);

  const isDark = theme?.mode === "dark";
  const hasCoords = location?.latitude && location?.longitude;

  /* ─── map HTML memo ─── */
  const mapHtml = useMemo(() => {
    if (!hasCoords) return null;
    return buildMapHtml(location.latitude, location.longitude, isDark);
  }, [location, isDark, hasCoords]);

  /* ─── fetch GPS position ─── */
  const fetchLocation = useCallback(async () => {
    setIsLoading(true);
    try {
      const timeout = new Promise((_, rej) =>
        setTimeout(() => rej(new Error("timeout")), 12000),
      );
      const gps = Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const result = await Promise.race([gps, timeout]);

      let formattedAddress = address;
      try {
        const reverseResult = await Location.reverseGeocodeAsync({
          latitude: result.coords.latitude,
          longitude: result.coords.longitude,
        });
        if (reverseResult && reverseResult.length > 0) {
          const item = reverseResult[0];
          const parts = [
            item.name || item.street,
            item.district || item.subregion || item.city,
            item.postalCode,
          ].filter(Boolean);
          if (parts.length > 0) {
            formattedAddress = parts.join(", ");
            setAddress(formattedAddress);
          }
        }
      } catch {
        // keep existing address
      }

      const loc = {
        latitude: result.coords.latitude,
        longitude: result.coords.longitude,
        altitude: result.coords.altitude ?? 0,
        accuracy: result.coords.accuracy,
        address: formattedAddress,
        capturedAt: new Date().toISOString(),
      };
      setLocation(loc);
      updateDraft({ location: loc });

      addNotification({
        title: "Location Captured",
        message: `GPS (${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}) linked to survey draft.`,
        type: "location",
      });
    } catch {
      Alert.alert("Error", "Could not fetch location. Try again.");
    } finally {
      setIsLoading(false);
    }
  }, [updateDraft, addNotification, address]);

  /* ─── permission check on mount ─── */
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!mounted) return;
        const granted = status === "granted";
        setPermissionStatus(granted ? "granted" : "denied");
        if (granted && !location) {
          fetchLocation();
        }
      } catch {
        if (mounted) setPermissionStatus("denied");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ─── clipboard ─── */
  const handleCopy = useCallback(async () => {
    if (!location) return;
    await Clipboard.setStringAsync(
      `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`,
    );
    Alert.alert("Copied", "Coordinates copied to clipboard.");
  }, [location]);

  /* ─── open google maps ─── */
  const handleOpenMaps = useCallback(() => {
    if (!location) return;
    Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`,
    );
  }, [location]);

  /* ─── accuracy helpers ─── */
  const getAccColor = (a) => {
    if (a == null) return colors.textSecondary;
    if (a < GOOD_ACCURACY) return colors.success;
    if (a < FAIR_ACCURACY) return colors.primary;
    return colors.warning;
  };
  const getAccLabel = (a) => {
    if (a == null) return "—";
    if (a < GOOD_ACCURACY) return "Excellent";
    if (a < FAIR_ACCURACY) return "Good";
    return "Fair";
  };
  const fmtTime = (iso) => {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "—";
    }
  };

  /* ═══ DENIED STATE ═══ */
  if (permissionStatus === "denied") {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        <AppHeader title="Location" />
        <View style={[styles.center, { padding: spacing.xxl }]}>
          <View
            style={[
              styles.deniedIcon,
              { backgroundColor: colors.primary + "14" },
            ]}
          >
            <Feather name="map-pin" size={32} color={colors.primary} />
          </View>
          <Text
            style={{
              color: colors.textPrimary,
              fontFamily: typeScale.h2.fontFamily,
              fontSize: typeScale.h2.fontSize,
              marginTop: spacing.lg,
              textAlign: "center",
            }}
          >
            Location Access Required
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
            Allow location access to tag survey sites with GPS coordinates.
          </Text>
          <View
            style={{
              marginTop: spacing.xl,
              gap: spacing.md,
              width: "100%",
              maxWidth: 240,
            }}
          >
            <Button
              label="Open Settings"
              onPress={() => Linking.openSettings()}
            />
            <Button
              label="Try Again"
              onPress={async () => {
                const { status } =
                  await Location.requestForegroundPermissionsAsync();
                setPermissionStatus(
                  status === "granted" ? "granted" : "denied",
                );
              }}
              variant="secondary"
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  /* ═══ LOADING STATE ═══ */
  if (permissionStatus === "pending" || (isLoading && !location)) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        <AppHeader title="Location" />
        <View style={styles.center}>
          <BenchmarkSpinner size={40} />
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.body.fontFamily,
              fontSize: typeScale.body.fontSize,
              marginTop: spacing.lg,
            }}
          >
            Acquiring GPS signal…
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  /* ═══ MAIN UI ═══ */
  const accColor = getAccColor(location?.accuracy);

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <AppHeader title="Location" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ═══ 1. GPS STATUS BAR ═══ */}
        <View
          style={[
            styles.statusBar,
            {
              backgroundColor: colors.card,
              borderBottomColor: colors.border,
              paddingHorizontal: spacing.lg,
            },
          ]}
        >
          <View style={styles.statusLeft}>
            <View
              style={[
                styles.statusIcon,
                {
                  backgroundColor: colors.success + "15",
                  borderColor: colors.success + "30",
                },
              ]}
            >
              <Feather name="radio" size={13} color={colors.success} />
            </View>
            <View style={{ marginLeft: 10 }}>
              <Text
                style={{
                  color: colors.textPrimary,
                  fontFamily: typeScale.body.fontFamily,
                  fontSize: 13,
                  fontWeight: "600",
                }}
              >
                GPS Location Service
              </Text>
              <Text
                style={{
                  color: colors.textSecondary,
                  fontSize: 11,
                  marginTop: 1,
                }}
              >
                Hardware GPS • Active
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.liveBadge,
              {
                backgroundColor: colors.success + "1A",
                borderColor: colors.success + "33",
              },
            ]}
          >
            <View
              style={[styles.liveDot, { backgroundColor: colors.success }]}
            />
            <Text style={[styles.liveBadgeText, { color: colors.success }]}>
              Live
            </Text>
          </View>
        </View>

        {/* ═══ 2. INTERACTIVE MAP (WebView + Leaflet + OpenStreetMap) ═══ */}
        <View
          style={[
            styles.mapWrapper,
            { backgroundColor: isDark ? "#1a1a2e" : "#e8e8e8" },
          ]}
        >
          {mapHtml ? (
            <WebView
              source={{ html: mapHtml }}
              style={styles.mapWebView}
              scrollEnabled={false}
              nestedScrollEnabled={false}
              javaScriptEnabled
              domStorageEnabled
              startInLoadingState
              originWhitelist={["*"]}
              renderLoading={() => (
                <View style={styles.mapLoading}>
                  <BenchmarkSpinner size={28} />
                </View>
              )}
            />
          ) : (
            <View style={styles.mapPlaceholder}>
              <Feather
                name="map"
                size={32}
                color={colors.textSecondary}
              />
              <Text
                style={{
                  color: colors.textSecondary,
                  fontSize: 12,
                  marginTop: 8,
                }}
              >
                Waiting for coordinates…
              </Text>
            </View>
          )}

          {/* Floating open-in-maps button */}
          <TouchableOpacity
            onPress={handleOpenMaps}
            activeOpacity={0.8}
            style={[
              styles.mapFab,
              {
                backgroundColor: colors.card + "EE",
                borderColor: colors.border,
                bottom: 12,
                right: 14,
              },
            ]}
          >
            <Feather
              name="external-link"
              size={15}
              color={colors.textPrimary}
            />
          </TouchableOpacity>
        </View>

        {/* ═══ Content below map ═══ */}
        <View style={{ paddingHorizontal: spacing.lg }}>
          {/* ═══ 3. COORDINATE TILES (2×2 GRID) ═══ */}
          <View style={[styles.tileGrid, { marginTop: spacing.lg }]}>
            <MetricTile
              icon="navigation"
              iconColor={colors.primary}
              label="Latitude"
              value={
                location?.latitude ? location.latitude.toFixed(6) : "—"
              }
              colors={colors}
              typeScale={typeScale}
              mono
            />
            <MetricTile
              icon="navigation"
              iconColor={colors.secondary}
              label="Longitude"
              value={
                location?.longitude ? location.longitude.toFixed(6) : "—"
              }
              colors={colors}
              typeScale={typeScale}
              mono
            />
            <MetricTile
              icon="trending-up"
              iconColor={colors.success}
              label="Altitude"
              value={
                location?.altitude != null
                  ? `${location.altitude.toFixed(1)} m`
                  : "— m"
              }
              colors={colors}
              typeScale={typeScale}
              mono
            />
            <MetricTile
              icon="clock"
              iconColor={colors.warning}
              label="Last Update"
              value={fmtTime(location?.capturedAt)}
              colors={colors}
              typeScale={typeScale}
            />
          </View>

          {/* ═══ 4. ADDRESS CARD ═══ */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleOpenMaps}
            style={[
              styles.addressRow,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                marginTop: spacing.md,
              },
            ]}
          >
            <View
              style={[
                styles.addressPin,
                { backgroundColor: colors.primary + "14" },
              ]}
            >
              <Feather name="map-pin" size={16} color={colors.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text
                style={[
                  styles.addressMeta,
                  { color: colors.textSecondary },
                ]}
              >
                Survey Site Address
              </Text>
              <Text
                style={[styles.addressVal, { color: colors.textPrimary }]}
                numberOfLines={2}
              >
                {address}
              </Text>
            </View>
            <Feather
              name="chevron-right"
              size={16}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          {/* ═══ 5. ACCURACY CARD ═══ */}
          <View
            style={[
              styles.accCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                marginTop: spacing.md,
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={[styles.accLabel, { color: colors.textSecondary }]}
              >
                GPS Precision
              </Text>
              <Text
                style={[
                  styles.accValue,
                  {
                    color: colors.textPrimary,
                    fontFamily: typeScale.data.fontFamily,
                  },
                ]}
              >
                ±{location?.accuracy != null ? location.accuracy.toFixed(1) : "—"}m
              </Text>
            </View>
            <View
              style={[
                styles.accChip,
                {
                  backgroundColor: accColor + "18",
                  borderColor: accColor + "40",
                },
              ]}
            >
              <View
                style={[styles.accDot, { backgroundColor: accColor }]}
              />
              <Text style={[styles.accChipText, { color: accColor }]}>
                {getAccLabel(location?.accuracy)}
              </Text>
            </View>
          </View>

          {/* ═══ 6. ACTION BUTTONS ═══ */}
          <View style={[styles.actions, { marginTop: spacing.lg }]}>
            <Button
              label={isLoading ? "Refreshing…" : "Refresh Location"}
              onPress={fetchLocation}
              loading={isLoading}
              fullWidth
            />
            <View style={styles.actionRow}>
              <View style={{ flex: 1 }}>
                <Button
                  label="Copy Coordinates"
                  onPress={handleCopy}
                  variant="secondary"
                  fullWidth
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  label="Open Maps"
                  onPress={handleOpenMaps}
                  variant="secondary"
                  fullWidth
                />
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ══════════════════════════════════════════════════════════════
   STYLES
   ══════════════════════════════════════════════════════════════ */
const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  deniedIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },

  /* ─── GPS STATUS BAR ─── */
  statusBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  statusLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  liveBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },

  /* ─── MAP ─── */
  mapWrapper: {
    width: "100%",
    height: 280,
    position: "relative",
    overflow: "hidden",
  },
  mapWebView: {
    flex: 1,
    backgroundColor: "transparent",
  },
  mapLoading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  mapPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  mapFab: {
    position: "absolute",
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },

  /* ─── TILE GRID ─── */
  tileGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  tile: {
    width: (SCREEN_WIDTH - 32 - 10) / 2,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  tileIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  tileBody: {
    marginLeft: 10,
    flex: 1,
  },
  tileLabel: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  tileValue: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: 2,
  },

  /* ─── ADDRESS ROW ─── */
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  addressPin: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  addressMeta: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  addressVal: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 3,
    lineHeight: 18,
  },

  /* ─── ACCURACY CARD ─── */
  accCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  accLabel: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  accValue: {
    fontSize: 26,
    fontWeight: "800",
    marginTop: 4,
  },
  accChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  accDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
  accChipText: {
    fontSize: 12,
    fontWeight: "700",
  },

  /* ─── ACTIONS ─── */
  actions: {
    gap: 10,
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
  },
});
