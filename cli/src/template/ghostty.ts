import type { Template } from './index.js';
import { brightMix, colorSetToVariants } from '../color-set/index.js';
import { source } from 'common-tags';

const template: Template = {
  name: 'Ghostty',
  render: async function* (colorSet) {
    for (const { title, colors, isDark } of colorSetToVariants(colorSet)) {
      yield {
        path: title.kebab,
        content: source`
          palette = 0=${isDark ? colors.shade2 : colors.shade6}
          palette = 1=${colors.accent0}
          palette = 2=${colors.accent3}
          palette = 3=${colors.accent2}
          palette = 4=${colors.accent5}
          palette = 5=${colors.accent7}
          palette = 6=${colors.accent4}
          palette = 7=${isDark ? colors.shade6 : colors.shade2}
          palette = 8=${isDark ? colors.shade3 : colors.shade5}
          palette = 9=${brightMix(colors, 'accent0', isDark)}
          palette = 10=${brightMix(colors, 'accent3', isDark)}
          palette = 11=${brightMix(colors, 'accent2', isDark)}
          palette = 12=${brightMix(colors, 'accent5', isDark)}
          palette = 13=${brightMix(colors, 'accent7', isDark)}
          palette = 14=${brightMix(colors, 'accent4', isDark)}
          palette = 15=${isDark ? colors.shade7 : colors.shade1}
          background = ${colors.shade0}
          foreground = ${colors.shade6}
          cursor-color = ${colors.accent6}
          cursor-text = ${colors.shade0}
          selection-background = ${colors.accent5}
          selection-foreground = ${colors.shade0}
        `,
      };
    }
  },
  renderInstructions: (paths) => {
    const names = paths.map((p) => p.slice(p.lastIndexOf('/') + 1));
    const light = names.find((name) => name.endsWith('-light'));
    const dark = names.find((name) => name.endsWith('-dark'));
    const theme = light && dark ? `light:${light},dark:${dark}` : light ?? dark;
    return source`
      Copy the generated theme files to \`$XDG_CONFIG_HOME/ghostty/themes/\` (usually \`~/.config/ghostty/themes/\`), creating the directory if necessary:

      ${paths.map((p) => `* \`${p}\``).join('\n')}

      ${theme ? `In your Ghostty config, set \`theme = ${theme}\`.` : ''}
      ${light && dark ? 'Ghostty switches between these themes based on the system appearance.' : ''}
      Reload your Ghostty configuration. Color settings in your main config override the theme.

      See [Ghostty's theme documentation](https://ghostty.org/docs/features/theme) for details.
    `;
  },
};

export default template;
