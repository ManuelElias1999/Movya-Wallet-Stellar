import { registerHooks } from 'node:module';
import { createElement } from 'react';
import type { Contact } from '../../src/services/backend/contacts';

// Render the real screen state and callbacks without native UI or backend calls.
export const screenState = {
  contacts: [] as Contact[],
  routes: [] as unknown[],
};
const host = (name: string) => function Host(props: any) { return createElement(name, props); };
export const Text = host('NativeText');
export const TextInput = host('NativeTextInput');
export const Pressable = host('NativePressable');
export const PressableScale = Pressable;
export const View = host('NativeView');
export const ScrollView = host('ScrollView');
export const SafeAreaView = host('SafeAreaView');
export const Switch = host('NativeSwitch');
export const Ionicons = host('Icon');
export const PageHeader = host('PageHeader');
export const InternalScreenBackground = host('InternalScreenBackground');
export const MovyaContextHelp = host('MovyaContextHelp');
export const ProfilePhoto = host('ProfilePhoto');
export const LanguageSelector = host('LanguageSelector');
export const KeyboardSheet = (props: any) => props.visible ? createElement('KeyboardSheet', props) : null;
export const StyleSheet = { create: (value: any) => value };
export const Keyboard = { dismiss() {} };
export const Alert = { alert() {} };
export const useRouter = () => ({ push: (route: unknown) => screenState.routes.push(route) });
export const useContacts = () => ({ contacts: screenState.contacts, persistent: true, loading: false, error: '' });
export const useAuth = () => ({ user: null });
export const useLanguage = () => ({ language: 'es', t: (value: string) => value });
export const contactDestination = async (contact: Contact) => contact.address;

export function installFlowMocks() {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  const mocked = new Set([
    'react-native', '@expo/vector-icons', 'expo-router', 'react-native-safe-area-context',
    '@/i18n/primitives', '@/components/PageHeader', '@/components/InternalScreenBackground',
    '@/components/MovyaContextHelp', '@/components/PressableScale', '@/components/KeyboardSheet',
    '@/context/ContactsContext', '@/services/backend/contacts', '@/context/AuthContext',
    '@/i18n/Language', '@/components/ProfilePhoto', '@/components/LanguageSelector',
  ]);
  registerHooks({ resolve(specifier, context, nextResolve) {
    return nextResolve(mocked.has(specifier) ? require.resolve('./flowRuntime') : specifier, context);
  } });
}
