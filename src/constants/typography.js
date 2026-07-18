export const fontFamilies = {
  displayMedium: "SpaceGrotesk_500Medium",
  displayBold: "SpaceGrotesk_700Bold",
  bodyRegular: "IBMPlexSans_400Regular",
  bodyMedium: "IBMPlexSans_500Medium",
  monoRegular: "IBMPlexMono_400Regular",
};

export const typeScale = {
  h1: {
    fontFamily: fontFamilies.displayBold,
    fontSize: 28,
    lineHeight: 34,
  },
  h2: {
    fontFamily: fontFamilies.displayMedium,
    fontSize: 20,
    lineHeight: 26,
  },
  body: {
    fontFamily: fontFamilies.bodyRegular,
    fontSize: 15,
    lineHeight: 22,
  },
  label: {
    fontFamily: fontFamilies.bodyMedium,
    fontSize: 13,
    lineHeight: 18,
  },
  caption: {
    fontFamily: fontFamilies.bodyRegular,
    fontSize: 12,
    lineHeight: 16,
  },
  data: {
    fontFamily: fontFamilies.monoRegular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.3,
  },
};
