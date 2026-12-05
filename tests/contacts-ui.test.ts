import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createElement } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { installFlowMocks, screenState } from './fixtures/flowRuntime';
installFlowMocks();
const ContactsScreen = require('../app/(tabs)/contacts').default;
const content = (tree: ReactTestRenderer) => JSON.stringify(tree.toJSON());

test('contacts search ignores accents, case and surrounding spaces without changing stored names', async () => {
  screenState.contacts = [
    { id: 'ana', name: 'Ana', handle: 'ana@example.com', favorite: false, initials: 'A', color: '#FFF' },
    { id: 'jose', name: 'José López', handle: 'jose@example.com', favorite: true, initials: 'JL', color: '#FFF' },
  ];
  const original = structuredClone(screenState.contacts);
  let tree!: ReactTestRenderer;
  await act(() => { tree = create(createElement(ContactsScreen)); });
  const search = () => tree.root.findByType('NativeTextInput' as any);
  assert.ok(content(tree).indexOf('José López') < content(tree).indexOf('ana@example.com'));
  await act(() => search().props.onChangeText('  JOSE LOPEZ  '));
  assert.ok(content(tree).includes('José López'));
  assert.ok(!content(tree).includes('ana@example.com'));
  await act(() => search().props.onChangeText('  ANA@EXAMPLE.COM '));
  assert.ok(content(tree).includes('ana@example.com'));
  assert.ok(!content(tree).includes('José López'));
  await act(() => search().props.onChangeText('unknown'));
  assert.ok(content(tree).includes('No encontramos contactos con esa búsqueda.'));
  assert.ok(!content(tree).includes('Todavía no hay contactos.'));
  await act(() => tree.root.findByProps({ accessibilityLabel: 'Limpiar búsqueda' }).props.onPress());
  assert.equal(search().props.value, '');
  assert.ok(content(tree).includes('José López'));
  assert.ok(content(tree).includes('ana@example.com'));
  assert.deepEqual(screenState.contacts, original);
  await act(() => tree.unmount());
});

test('an empty address book keeps its distinct add-first-contact guidance', async () => {
  screenState.contacts = [];
  let tree!: ReactTestRenderer;
  await act(() => { tree = create(createElement(ContactsScreen)); });
  assert.ok(content(tree).includes('Todavía no hay contactos. Agrega tu primera persona.'));
  assert.ok(!content(tree).includes('No encontramos contactos'));
  await act(() => tree.unmount());
});
