import { darkColors, lightColors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { radii } from "@/constants/radii";
import { typeScale, fontFamilies } from "@/constants/typography";

export function buildTheme(mode) {
  return {
    mode,
    colors: mode === "dark" ? darkColors : lightColors,
    spacing,
    radii,
    typeScale,
    fontFamilies,
  };
}
