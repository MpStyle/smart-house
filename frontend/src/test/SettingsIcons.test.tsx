import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSnapshotQuery } from '../api/api';
import { preferences } from '../book/preferences';
import { store } from '../book/store';
import DashboardCustomization from '../component/page/Settings/DashboardCustomization';
import DashboardOrdering from '../component/page/Settings/DashboardOrdering';
import type { DashboardCustomizations } from '../entity/DashboardCustomization';

vi.mock('../api/api', async importOriginal => ({
  ...await importOriginal<typeof import('../api/api')>(),
  useSnapshotQuery: vi.fn(),
}));
vi.mock('../book/i18n', () => ({ selectLanguage: vi.fn() }));

const home = { id: 'icons-home', name: 'Home', timezone: 'UTC' };
const measurement = {
  id: 'temperature', kind: 'temperature', deviceName: 'Sensor', value: 21, unit: '°C',
  measuredAt: null, hasHistory: true, updateFailed: false, status: 'unavailable' as const, sampleMinutes: null,
};
const rooms = [
  { id: 'living', name: 'Living', measurements: [measurement, { ...measurement, id: 'humidity', kind: 'humidity' }] },
  { id: 'office', name: 'Office', measurements: [{ ...measurement, id: 'co2', kind: 'co2' }] },
];

beforeEach(() => {
  store.dispatch(preferences.actions.setCustomizations({}));
  store.dispatch(preferences.actions.setRoomOrder({ homeId: home.id, ids: [] }));
  store.dispatch(preferences.actions.setMeasurementOrder({ homeId: home.id, roomId: 'living', ids: [] }));
  localStorage.clear();
  vi.mocked(useSnapshotQuery).mockReturnValue({
    currentData: { homeId: home.id, timezone: 'UTC', fetchedAt: '2026-10-20T10:00:00Z', rooms, warnings: [] },
    isSuccess: true, isError: false, isFetching: false, refetch: vi.fn(),
  } as ReturnType<typeof useSnapshotQuery>);
});
afterEach(() => { cleanup(); localStorage.clear(); });

function renderSettings() {
  render(<Provider store={store}>
    <DashboardCustomization home={home} />
    <DashboardOrdering home={home} />
  </Provider>);
}

function roomPreviews() {
  return [
    screen.getByRole('heading', { level: 3, name: 'Living' }),
    screen.getByRole('heading', { level: 3, name: 'Readings in Living' }),
    within(screen.getByRole('list', { name: 'Room order' })).getByText('Living').closest('li')!,
  ];
}

function measurementRow(name: string) {
  const label = screen.getByText(`Show reading: ${name}`);
  return label.parentElement!.parentElement!.parentElement!;
}

function expectRoomIcon(testId: string) {
  for (const preview of roomPreviews()) {
    const icon = within(preview).getByTestId(testId);
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon.compareDocumentPosition(preview.lastChild!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  }
}

function expectRoomIconColor(color: string) {
  for (const preview of roomPreviews())
    expect(within(preview).getByTestId('HomeOutlinedIcon')).toHaveStyle({ color });
}

describe('dashboard icons in settings', () => {
  it('shows decorative default room icons and matching measurement icons beside names in both sections', () => {
    renderSettings();
    expectRoomIcon('HomeOutlinedIcon');
    for (const [name, icon] of [
      ['Temperature', 'ThermostatOutlinedIcon'], ['Humidity', 'WaterDropOutlinedIcon'], ['CO₂', 'Co2Icon'],
    ]) {
      const row = measurementRow(`${name} · Sensor`);
      expect(within(row).getByRole('switch')).toBeInTheDocument();
      expect(within(row).getByTestId(icon)).toHaveAttribute('aria-hidden', 'true');
      const handle = screen.getByRole('button', { name: `Reorder ${name} - Sensor` });
      expect(within(handle.closest('li')!).getByTestId(icon)).toHaveAttribute('aria-hidden', 'true');
    }
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('updates every room preview when choosing and resetting a built-in icon', () => {
    renderSettings();
    const room = within(screen.getByRole('region', { name: 'Customize Living' }));
    fireEvent.click(within(room.getByRole('group', { name: 'Icon for room: Living' })).getByRole('button', { name: 'Garden' }));
    expectRoomIcon('YardOutlinedIcon');
    expect(JSON.parse(localStorage.getItem('smart-house.dashboardCustomizations')!)[home.id].rooms.living.icon)
      .toEqual({ kind: 'builtIn', name: 'garden' });
    fireEvent.click(room.getByRole('button', { name: 'Reset icon' }));
    expectRoomIcon('HomeOutlinedIcon');
  });

  it('shows saved uploaded room images in all previews and restores defaults on reset', () => {
    const data = 'data:image/png;base64,YQ==';
    store.dispatch(preferences.actions.setCustomizations({
      [home.id]: { rooms: { living: { icon: { kind: 'image', data } } } },
    }));
    renderSettings();
    for (const preview of roomPreviews()) {
      const image = preview.querySelector('img')!;
      expect(image).toHaveAttribute('src', data);
      expect(image).toHaveAttribute('alt', '');
      expect(image).toHaveAttribute('aria-hidden', 'true');
      expect(image.style.color).toBe('');
    }
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    fireEvent.click(within(screen.getByRole('region', { name: 'Customize Living' })).getByRole('button', { name: 'Reset icon' }));
    expectRoomIcon('HomeOutlinedIcon');
  });

  it('chooses a reading color independently and restores its automatic unit color', () => {
    renderSettings();
    const colorPicker = screen.getByRole('combobox', { name: 'Color for Temperature · Sensor' });
    expect(colorPicker).toHaveTextContent('Automatic (°C)');

    fireEvent.mouseDown(colorPicker);
    fireEvent.click(screen.getByRole('option', { name: 'Orange' }));
    expect(store.getState().preferences.dashboardCustomizations[home.id].measurementColors)
      .toEqual({ temperature: 'orange' });
    expect(JSON.parse(localStorage.getItem('smart-house.dashboardCustomizations')!)[home.id].measurementColors)
      .toEqual({ temperature: 'orange' });
    expect(colorPicker).toHaveTextContent('Orange');
    const customizationIcon = within(screen.getByRole('region', { name: 'Customize Living' }))
      .getAllByTestId('ThermostatOutlinedIcon')[0];
    expect(customizationIcon).toHaveStyle({ color: 'rgb(230, 81, 0)' });
    const reorderIcon = within(screen.getByRole('button', { name: 'Reorder Temperature - Sensor' }).closest('li')!)
      .getByTestId('ThermostatOutlinedIcon');
    expect(reorderIcon).toHaveStyle({ color: 'rgb(230, 81, 0)' });

    fireEvent.mouseDown(colorPicker);
    fireEvent.click(screen.getByRole('option', { name: 'Automatic (°C)' }));
    expect(store.getState().preferences.dashboardCustomizations[home.id].measurementColors).toBeUndefined();
    expect(colorPicker).toHaveTextContent('Automatic (°C)');
    expect(reorderIcon).toHaveStyle({ color: 'rgb(21, 101, 192)' });
  });

  it('chooses home and room icon colors independently and resets them to the theme color', () => {
    renderSettings();
    const homeColor = screen.getByRole('combobox', { name: 'Icon color for Home' });
    const roomColor = screen.getByRole('combobox', { name: 'Icon color for Living' });

    fireEvent.mouseDown(homeColor);
    fireEvent.click(screen.getByRole('option', { name: 'Green' }));
    fireEvent.mouseDown(roomColor);
    fireEvent.click(screen.getByRole('option', { name: 'Orange' }));

    expect(store.getState().preferences.dashboardCustomizations[home.id]).toMatchObject({
      iconColor: 'green',
      rooms: { living: { iconColor: 'orange' } },
    });
    expect(JSON.parse(localStorage.getItem('smart-house.dashboardCustomizations')!)[home.id]).toMatchObject({
      iconColor: 'green',
      rooms: { living: { iconColor: 'orange' } },
    });
    expectRoomIconColor('rgb(230, 81, 0)');

    fireEvent.mouseDown(homeColor);
    fireEvent.click(screen.getByRole('option', { name: 'Automatic (theme)' }));
    fireEvent.mouseDown(roomColor);
    fireEvent.click(screen.getByRole('option', { name: 'Automatic (theme)' }));
    expect(store.getState().preferences.dashboardCustomizations[home.id].iconColor).toBeUndefined();
    expect(store.getState().preferences.dashboardCustomizations[home.id].rooms.living.iconColor).toBeUndefined();
    expectRoomIconColor('rgb(25, 118, 210)');
  });

  it('keeps hidden entries editable and preserves their icons and saved order', () => {
    store.dispatch(preferences.actions.setCustomizations({
      [home.id]: { rooms: { living: {
        hidden: true, hiddenMeasurementIds: ['temperature'], icon: { kind: 'builtIn', name: 'bedroom' },
      } } },
    }));
    store.dispatch(preferences.actions.setRoomOrder({ homeId: home.id, ids: ['office', 'living'] }));
    store.dispatch(preferences.actions.setMeasurementOrder({ homeId: home.id, roomId: 'living', ids: ['humidity', 'temperature'] }));
    renderSettings();
    expectRoomIcon('BedOutlinedIcon');
    expect(screen.getByRole('switch', { name: 'Show room: Living' })).not.toBeChecked();
    const roomColor = screen.getByRole('combobox', { name: 'Icon color for Living' });
    expect(roomColor).toHaveAttribute('aria-disabled', 'true');
    const toggle = within(measurementRow('Temperature · Sensor')).getByRole('switch');
    expect(toggle).not.toBeChecked();
    expect(within(screen.getByRole('list', { name: 'Room order' })).getAllByRole('listitem').map(item => item.textContent))
      .toEqual(['Office', 'Living']);
    expect(within(screen.getByRole('list', { name: 'Readings in Living' })).getAllByRole('listitem').map(item => item.textContent))
      .toEqual(['HumiditySensor', 'TemperatureSensor']);
    fireEvent.click(toggle);
    expect(toggle).toBeChecked();
    expectRoomIcon('BedOutlinedIcon');
    fireEvent.click(screen.getByRole('switch', { name: 'Show room: Living' }));
    expect(roomColor).not.toHaveAttribute('aria-disabled', 'true');
  });

  it('preserves every previous room preview and reports an error when saving fails', () => {
    const previous: DashboardCustomizations = {
      [home.id]: { rooms: { living: { icon: { kind: 'builtIn', name: 'bedroom' } } } },
    };
    store.dispatch(preferences.actions.setCustomizations(previous));
    localStorage.setItem('smart-house.dashboardCustomizations', JSON.stringify(previous));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('Full', 'QuotaExceededError'); });
    renderSettings();
    const picker = within(screen.getByRole('group', { name: 'Icon for room: Living' }));
    fireEvent.click(picker.getByRole('button', { name: 'Garden' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Your previous settings have been kept');
    expectRoomIcon('BedOutlinedIcon');
    expect(store.getState().preferences.dashboardCustomizations).toEqual(previous);
    expect(JSON.parse(localStorage.getItem('smart-house.dashboardCustomizations')!)).toEqual(previous);
  });
});
