import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createElement } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { installFlowMocks, screenState } from './fixtures/flowRuntime';
installFlowMocks();
const SendScreen = require('../app/(tabs)/send').default;
const reviewButton = (tree: ReactTestRenderer) => tree.root.findAllByType('NativePressable' as any).find(node => node.findAllByType('NativeText' as any).some(text => text.props.children === 'Revisar envío'))!;

test('send rejects invalid draft amounts before preparing a transaction', async () => {
  screenState.params = { address: 'GRECIPIENT', token: 'XLM' };
  screenState.preparations = [];
  let tree!: ReactTestRenderer;
  await act(() => { tree = create(createElement(SendScreen)); });
  const input = () => tree.root.findAllByType('NativeTextInput' as any).find(node => node.props.accessibilityLabel === 'Monto')!;
  for (const value of ['', ' ', '0', '-1', '1e3', '1.00000001', '1,2,3', '922337203685.4775808']) {
    await act(() => input().props.onChangeText(value));
    assert.equal(reviewButton(tree).props.disabled, true, value);
    assert.deepEqual(reviewButton(tree).props.accessibilityState, { disabled: true });
    // Defensive callback guard also rejects a programmatic press of a disabled button.
    await act(async () => reviewButton(tree).props.onPress());
  }
  assert.deepEqual(screenState.preparations, []);
  assert.ok(JSON.stringify(tree.toJSON()).includes('El monto debe ser positivo'));
  await act(() => tree.unmount());
});

test('send accepts comma decimals and seven-digit precision but still requires a separate review', async () => {
  screenState.params = { address: 'GRECIPIENT', token: 'XLM', amount: '0,0000001' };
  screenState.preparations = [];
  let tree!: ReactTestRenderer;
  await act(() => { tree = create(createElement(SendScreen)); });
  assert.equal(reviewButton(tree).props.disabled, false);
  await act(async () => reviewButton(tree).props.onPress());
  assert.deepEqual(screenState.preparations, [{ source: 'GSENDER', destination: 'GRECIPIENT', amount: '0,0000001', asset: 'XLM' }]);
  assert.ok(tree.root.findByType('PaymentReviewSheet' as any).props.review);
  assert.equal(reviewButton(tree).props.disabled, true);
  await act(() => tree.unmount());
});
