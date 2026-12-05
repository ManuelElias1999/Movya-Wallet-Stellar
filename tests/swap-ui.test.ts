import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createElement } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { installFlowMocks } from './fixtures/flowRuntime';
installFlowMocks();
const SwapScreen = require('../app/(tabs)/swap').default;
const input = (tree: ReactTestRenderer) => tree.root.findByType('NativeTextInput' as any);
const button = (tree: ReactTestRenderer, label: string) => tree.root.findAllByType('NativePressable' as any).find(node => node.props.accessibilityLabel === label)!;
const pair = (tree: ReactTestRenderer) => tree.root.findAllByType('TokenIcon' as any).map(node => node.props.code);
const reviewButton = (tree: ReactTestRenderer) => tree.root.findAllByType('NativePressable' as any).find(node => node.findAllByType('NativeText' as any).some(text => text.props.children === 'Revisar cambio'))!;
async function choose(tree: ReactTestRenderer, side: 'entregas' | 'recibes', code: string) {
  await act(() => button(tree, `Elegir activo que ${side}`).props.onPress());
  await act(() => tree.root.findByType('TokenSelector' as any).props.onChange(code));
}

test('changing either swap asset clears the amount, but reselecting the same asset preserves it', async () => {
  let tree!: ReactTestRenderer;
  await act(() => { tree = create(createElement(SwapScreen)); });
  assert.ok(JSON.stringify(tree.toJSON()).includes('Vista previa: los cambios de activos aún no están habilitados.'));
  await act(() => input(tree).props.onChangeText('10'));
  await choose(tree, 'entregas', 'USDC');
  assert.equal(input(tree).props.value, '10');
  await choose(tree, 'recibes', 'XLM');
  assert.equal(input(tree).props.value, '10');
  await choose(tree, 'entregas', 'EURC');
  assert.deepEqual(pair(tree), ['EURC', 'XLM']);
  assert.equal(input(tree).props.value, '');
  assert.equal(reviewButton(tree).props.disabled, true);
  await act(() => input(tree).props.onChangeText('20'));
  await choose(tree, 'recibes', 'AQUA');
  assert.deepEqual(pair(tree), ['EURC', 'AQUA']);
  assert.equal(input(tree).props.value, '');
  await act(() => tree.unmount());
});

test('reversing or selecting the opposite asset never reinterprets the old amount', async () => {
  let tree!: ReactTestRenderer;
  await act(() => { tree = create(createElement(SwapScreen)); });
  await act(() => input(tree).props.onChangeText('50'));
  await act(() => button(tree, 'Invertir activos').props.onPress());
  assert.deepEqual(pair(tree), ['XLM', 'USDC']);
  assert.equal(input(tree).props.value, '');
  await act(() => input(tree).props.onChangeText('15'));
  await choose(tree, 'entregas', 'USDC');
  assert.deepEqual(pair(tree), ['USDC', 'XLM']);
  assert.equal(input(tree).props.value, '');
  await act(() => input(tree).props.onChangeText('25'));
  await choose(tree, 'recibes', 'USDC');
  assert.deepEqual(pair(tree), ['XLM', 'USDC']);
  assert.equal(input(tree).props.value, '');
  await act(() => tree.unmount());
});
