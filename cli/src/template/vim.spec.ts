import test from 'ava';
import themer from '../index.js';
import defaultColors from '../color-set/default.js';

test('Vim and Neovim generated installation instructions', async (t) => {
  const files = [];
  for await (const file of themer(['default'], ['vim'], {
    wallpaperSizes: [],
  })) {
    files.push(file);
  }
  const readme = files.find((file) => file.path === 'Default/README.md');
  t.truthy(readme);
  t.truthy(files.find((file) => file.path === 'Default/Vim/ThemerDefault.vim'));
  t.assert(readme?.content.includes('~/.vim/colors/'));
  t.assert(readme?.content.includes('~/.config/nvim/colors/'));
  t.assert(readme?.content.includes('Vim/ThemerDefault.vim'));
  t.assert(readme?.content.includes("stdpath('config')"));
  t.assert(readme?.content.includes('vim.opt.background = "dark"'));
  t.assert(readme?.content.includes('vim.cmd("colorscheme ThemerDefault")'));
});

test('Neovim instructions choose a supported background for light-only themes', async (t) => {
  if (!('light' in defaultColors.variants)) {
    throw new Error('Expected a light variant in the default color set');
  }
  for await (const file of themer(
    [{ name: 'Light Only', variants: { light: defaultColors.variants.light } }],
    ['vim'],
    { wallpaperSizes: [] },
  )) {
    if (file.path.endsWith('README.md')) {
      t.assert(file.content.includes('set background=light'));
      t.assert(file.content.includes('vim.opt.background = "light"'));
      t.assert(file.content.includes('vim.cmd("colorscheme ThemerLightOnly")'));
    }
  }
  t.plan(3);
});
