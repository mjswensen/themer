import test from 'ava';
import themer, { type ColorSet, type BuiltInColorSet } from '../index.js';

const lightOnly: ColorSet = {
  name: 'Light Only',
  variants: {
    light: {
      shade0: '#ffffff',
      shade7: '#111111',
      accent0: '#a02030',
      accent1: '#b04020',
      accent2: '#a08010',
      accent3: '#408030',
      accent4: '#207080',
      accent5: '#3040a0',
      accent6: '#803080',
      accent7: '#904070',
    },
  },
};

const fixtures: {
  label: string;
  colors: BuiltInColorSet | ColorSet;
  root: string;
  names: string[];
  theme: string;
}[] = [
  {
    label: 'paired',
    colors: 'finger-paint',
    root: 'Finger Paint',
    names: ['themer-finger-paint-dark', 'themer-finger-paint-light'],
    theme: 'light:themer-finger-paint-light,dark:themer-finger-paint-dark',
  },
  {
    label: 'dark only',
    colors: 'dracula',
    root: 'Dracula',
    names: ['themer-dracula-dark'],
    theme: 'themer-dracula-dark',
  },
  {
    label: 'light only',
    colors: lightOnly,
    root: 'Light Only',
    names: ['themer-light-only-light'],
    theme: 'themer-light-only-light',
  },
];

for (const { label, colors, root, names, theme } of fixtures) {
  test(`ghostty ${label}`, async (t) => {
    const files = [];
    for await (const file of themer([colors], ['ghostty', 'kitty'], {
      wallpaperSizes: [],
    })) {
      files.push(file);
    }
    const themes = files.filter((file) =>
      file.path.startsWith(`${root}/Ghostty/`),
    );
    t.deepEqual(
      themes.map((file) => file.path),
      names.map((name) => `${root}/Ghostty/${name}`),
    );
    const readme = files.find((file) => file.path === `${root}/README.md`);
    t.truthy(readme);
    t.true((readme?.content ?? '').includes(`\`theme = ${theme}\``));
    for (const name of names) {
      t.true((readme?.content ?? '').includes(`\`Ghostty/${name}\``));
      const ghostty = themes.find(
        (file) => file.path === `${root}/Ghostty/${name}`,
      );
      const kitty = files.find(
        (file) => file.path === `${root}/Kitty/${name}.conf`,
      );
      if (!ghostty || !kitty) {
        t.fail(`Missing Ghostty or Kitty file for ${name}`);
        continue;
      }
      const color = (key: string) =>
        kitty.content
          .split('\n')
          .find((line) => line.startsWith(`${key} `))
          ?.slice(key.length + 1);
      const lines = ghostty.content.trim().split('\n');
      t.deepEqual(lines, [
        ...Array.from({ length: 16 }, (_, i) => `palette = ${i}=${color(`color${i}`)}`),
        `background = ${color('background')}`,
        `foreground = ${color('foreground')}`,
        `cursor-color = ${color('cursor')}`,
        `cursor-text = ${color('background')}`,
        `selection-background = ${color('selection_background')}`,
        `selection-foreground = ${color('selection_foreground')}`,
      ]);
      for (const line of lines) t.regex(line, /#[0-9a-f]{6}$/i);
    }
  });
}
