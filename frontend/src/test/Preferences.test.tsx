import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Preferences from '../component/page/Settings/Preferences';
import { preferences } from '../book/preferences';
import { changeLanguage, store } from '../book/store';
import { selectLanguage } from '../book/i18n';
import { createAppTheme } from '../book/useAppTheme';

vi.mock('../book/i18n', () => ({ selectLanguage: vi.fn() }));

beforeEach(() => {
  store.dispatch(changeLanguage.fulfilled('en', 'reset', 'en'));
  store.dispatch(preferences.actions.setTheme('system'));
  localStorage.clear();
  vi.mocked(selectLanguage).mockImplementation(async language => language);
});
afterEach(() => {
  cleanup();
  store.dispatch(changeLanguage.fulfilled('en', 'reset', 'en'));
  store.dispatch(preferences.actions.setTheme('system'));
  localStorage.clear();
});

describe('settings radio preferences', () => {
  it('shows language and appearance as two distinct named sections without selects', () => {
    render(<Provider store={store}><Preferences /></Provider>);
    const language = within(screen.getByRole('region', { name: 'Language' }));
    const theme = within(screen.getByRole('region', { name: 'Appearance' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Language' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Appearance' })).toBeInTheDocument();
    expect(language.getAllByRole('radio')).toHaveLength(6);
    expect(theme.getAllByRole('radio')).toHaveLength(3);
    expect(language.getByRole('radio', { name: 'English' })).toBeChecked();
    expect(theme.getByRole('radio', { name: 'System' })).toBeChecked();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('places the matching decorative SVG before every language name without changing radio labels', () => {
    render(<Provider store={store}><Preferences /></Provider>);
    const flags = { English: 'gb', Italiano: 'it', Français: 'fr', Deutsch: 'de', Español: 'es', Português: 'pt' };
    for (const [name, country] of Object.entries(flags)) {
      const radio = screen.getByRole('radio', { name });
      const label = radio.closest('label')!;
      const flag = label.querySelector('img')!;
      const text = within(label).getByText(name);
      const source = flag.getAttribute('src')!;
      if (source.startsWith('data:image/svg+xml,'))
        expect(decodeURIComponent(source)).toMatch(new RegExp(`id=['"]flag-icons-${country}['"]`));
      else
        expect(source).toMatch(new RegExp(`/${country}\\.svg(?:\\?|$)`));
      expect(flag).toHaveAttribute('alt', '');
      expect(flag).toHaveAttribute('aria-hidden', 'true');
      expect(flag).toHaveStyle({ width: '24px', height: '18px' });
      expect(flag.compareDocumentPosition(text) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('saves selections immediately and keeps exactly one checked option in each group', async () => {
    render(<Provider store={store}><Preferences /></Provider>);
    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(localStorage.getItem('smart-house.theme')).toBe('dark');
    fireEvent.click(screen.getByRole('radio', { name: 'Italiano' }));
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Italiano' })).toBeChecked());
    expect(selectLanguage).toHaveBeenCalledWith('it');
    expect(localStorage.getItem('smart-house.language')).toBe('it');
    expect(screen.getAllByRole('radio', { checked: true })).toHaveLength(2);
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked();
  });

  it('shows decorative light, dark and split system previews using the application palettes', () => {
    render(<Provider store={store}><Preferences /></Provider>);
    for (const preference of ['light', 'dark', 'system'] as const) {
      const preview = screen.getByTestId(`theme-preview-${preference}`);
      expect(preview).toHaveAttribute('aria-hidden', 'true');
      const modes = preference === 'system' ? ['light', 'dark'] as const : [preference];
      expect(preview.children).toHaveLength(modes.length);
      for (const [index, mode] of modes.entries()) {
        expect(preview.children[index]).toHaveAttribute('data-mode', mode);
        expect(preview.children[index]).toHaveStyle({ backgroundColor: createAppTheme(mode).palette.background.default });
      }
      expect(preview.closest('label')).toContainElement(screen.getByRole('radio', {
        name: preference[0].toUpperCase() + preference.slice(1),
      }));
    }
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(9);
  });

  it('selects and saves a theme by clicking its preview without changing radio names', () => {
    render(<Provider store={store}><Preferences /></Provider>);
    fireEvent.click(screen.getByTestId('theme-preview-dark'));
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked();
    expect(localStorage.getItem('smart-house.theme')).toBe('dark');
    const selectedBorder = getComputedStyle(screen.getByTestId('theme-preview-dark').closest('label')!).borderColor;
    const otherBorder = getComputedStyle(screen.getByTestId('theme-preview-light').closest('label')!).borderColor;
    expect(selectedBorder).not.toBe(otherBorder);
    fireEvent.click(screen.getByTestId('theme-preview-system'));
    expect(screen.getByRole('radio', { name: 'System' })).toBeChecked();
    expect(localStorage.getItem('smart-house.theme')).toBe('system');
    expect(within(screen.getByRole('radiogroup', { name: 'Appearance' })).getAllByRole('radio', { checked: true })).toHaveLength(1);
  });

  it('disables only language options while translations are loading', () => {
    store.dispatch(changeLanguage.pending('loading-test', 'it'));
    render(<Provider store={store}><Preferences /></Provider>);
    for (const radio of within(screen.getByRole('radiogroup', { name: 'Language' })).getAllByRole('radio'))
      expect(radio).toBeDisabled();
    for (const radio of within(screen.getByRole('radiogroup', { name: 'Appearance' })).getAllByRole('radio'))
      expect(radio).toBeEnabled();
    fireEvent.click(screen.getByRole('radio', { name: 'Light' }));
    expect(localStorage.getItem('smart-house.theme')).toBe('light');
  });
});
