import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createElement } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { installFlowMocks, screenState } from './fixtures/flowRuntime';
installFlowMocks();
const SettingsScreen = require('../app/(tabs)/settings').default;

test('settings identifies unavailable options while keeping security navigation active', async () => {
  screenState.routes = [];
  let tree!: ReactTestRenderer;
  await act(() => { tree = create(createElement(SettingsScreen)); });
  const row = (title: string) => tree.root.findAllByType('NativePressable' as any).find(node => node.props.accessibilityLabel === title)!;
  for (const title of ['Datos personales', 'Moneda principal', 'Ayuda']) {
    const option = row(title);
    assert.equal(option.props.disabled, true);
    assert.deepEqual(option.props.accessibilityState, { disabled: true });
    assert.equal(option.props.onPress, undefined);
    assert.ok(option.findAllByType('NativeText' as any).some(node => node.props.children === 'Próximamente'));
    assert.ok(!option.findAllByType('Icon' as any).some(node => node.props.name === 'chevron-forward'));
  }
  assert.equal(row('Seguridad').props.disabled, false);
  await act(() => row('Seguridad').props.onPress());
  assert.deepEqual(screenState.routes, ['/security']);
  const notifications = tree.root.findByType('NativeSwitch' as any);
  assert.equal(notifications.props.disabled, true);
  assert.equal(notifications.props.value, false);
  assert.equal(notifications.props.onValueChange, undefined);
  await act(() => tree.unmount());
});
