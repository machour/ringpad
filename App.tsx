import './global.css';
import React, { useEffect, useRef, useState } from 'react';
import {
  AppState,
  Linking,
  Modal,
  ScrollView,
  StatusBar,
  View,
  useWindowDimensions,
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { NativeModule, requireOptionalNativeModule } from 'expo';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  House,
  LayoutGrid,
  Minus,
  Play,
  Plus,
  Power,
  Settings,
  Tv,
  VolumeX,
  X,
  type LucideIcon,
} from 'lucide-react-native';
import { Button } from './components/ui/button';
import { Text } from './components/ui/text';
import { Input } from './components/ui/input';

type Device = { host: string; name: string };
type State =
  | 'offline'
  | 'connecting'
  | 'code'
  | 'ready'
  | 'error'
  | 'tls'
  | 'disconnected'
  | 'invalid';
declare class Remote extends NativeModule<{
  state: (event: { value: State }) => void;
  device: (event: Device) => void;
}> {
  last(): string | null;
  open(host: string, force: boolean): void;
  scan(): void;
  stopScan(): void;
  close(): void;
  confirm(code: string): void;
  send(command: string): void;
}
const remote = requireOptionalNativeModule<Remote>('PocketRemote');
const fr = Intl.DateTimeFormat().resolvedOptions().locale.startsWith('fr');
const tr = (f: string, e: string) => (fr ? f : e);
const labels = {
  offline: tr('Choisir une TV', 'Choose TV'),
  connecting: tr('Connexion…', 'Connecting…'),
  code: tr('Appairage', 'Pairing'),
  ready: tr('Connectée', 'Connected'),
  tls: tr('Authentification', 'Authentication'),
  disconnected: tr('Déconnectée', 'Disconnected'),
  error: tr('TV inaccessible', 'TV unreachable'),
  invalid: tr('Code refusé', 'Invalid code'),
};
const row = 'w-full flex-row items-center justify-between';
const surface =
  'rounded-full bg-[#282a30] p-0 active:bg-[#464952] focus:border-white focus:border';
const white = '#f5f5f7';

function Controller() {
  const { width, height } = useWindowDimensions();
  const inset = useSafeAreaInsets();
  const available = height - inset.top - inset.bottom;
  const w = Math.min(width - 40, 400);
  const size = Math.max(48, Math.min(68, w / 5, available * 0.082));
  const dial = Math.max(184, Math.min(w * 0.94, available * 0.412));
  const [host, setHost] = useState(remote?.last() ?? '');
  const [state, setState] = useState<State>('offline');
  const [picker, setPicker] = useState(!host && !!remote);
  const [devices, setDevices] = useState<Device[]>([]);
  const [help, setHelp] = useState(false);
  const [code, setCode] = useState('');
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  function stop() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }
  function connect(address: string, force = false) {
    if (!remote) return;
    setCode('');
    setHost(address);
    setState('connecting');
    remote.open(address, force);
  }
  useEffect(() => {
    const status = remote?.addListener('state', ({ value }) => {
      setState(value);
      if (value === 'ready') setHelp(false);
      setPicker(value !== 'ready');
    });
    const found = remote?.addListener('device', (device) => {
      setDevices((list) => [
        ...list.filter((d) => d.host !== device.host),
        device,
      ]);
    });
    function resume() {
      const saved = remote?.last();
      if (saved) connect(saved);
      else if (remote) setPicker(true);
    }
    resume();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') resume();
      else {
        stop();
        remote?.close();
        setState('offline');
        setPicker(false);
      }
    });
    return () => {
      stop();
      sub.remove();
      status?.remove();
      found?.remove();
      remote?.close();
    };
  }, []);
  useEffect(() => {
    if (picker && state !== 'code' && state !== 'connecting') remote?.scan();
    else remote?.stopScan();
    return () => remote?.stopScan();
  }, [picker, state]);
  function dismiss() {
    if (help) {
      setHelp(false);
      return;
    }
    if (state === 'connecting' || state === 'code') {
      remote?.close();
      setState('offline');
    }
    setPicker(false);
  }
  function send(key: number | string) {
    if (state === 'ready') remote?.send(String(key));
    else setPicker(true);
  }
  function key(
    label: string,
    Icon: LucideIcon,
    command: number,
    repeat = false,
    diameter = size,
    flat = false,
  ) {
    return (
      <Button
        accessibilityLabel={label}
        className={
          flat ? 'rounded-full bg-transparent p-0 active:bg-[#494c55]' : surface
        }
        style={{ width: diameter, height: diameter }}
        onPressIn={() => {
          if (repeat) {
            stop();
            send(command);
          }
        }}
        onLongPress={() => {
          if (repeat && state === 'ready')
            timer.current = setInterval(() => send(command), 145);
        }}
        onPressOut={stop}
        onPress={() => {
          if (!repeat) send(command);
        }}
      >
        <Icon
          size={flat ? 32 : 25}
          strokeWidth={2.1}
          color={command === 26 ? '#ff665f' : white}
        />
      </Button>
    );
  }
  const valid =
    host.split('.').length === 4 &&
    host.split('.').every((n) => /^\d{1,3}$/.test(n) && Number(n) < 256);
  const pairing = state === 'code';
  const busy = state === 'connecting';
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#101114' }}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: w,
            height: Math.max(Math.min(available, 940), dial + size * 3 + 102),
            justifyContent: 'space-evenly',
          }}
        >
          <View className={row}>
            {key(tr('Marche ou veille', 'Power'), Power, 26)}
            <Button
              className="h-14 min-w-0 flex-1 rounded-full bg-transparent px-2 active:bg-zinc-800"
              onPress={() => setPicker(true)}
            >
              <View
                style={{
                  height: 8,
                  width: 8,
                  borderRadius: 4,
                  backgroundColor: state === 'ready' ? '#69dcab' : '#9598a2',
                }}
              />
              <Text
                numberOfLines={1}
                className="shrink text-base font-semibold text-white"
              >
                {state === 'ready' ? 'Android TV' : labels[state]}
              </Text>
              <ChevronDown size={17} color="#a3a5ad" />
            </Button>
            {key(tr('Réglages', 'Settings'), Settings, 176)}
          </View>
          <View
            style={{
              width: dial,
              height: dial,
              borderRadius: dial / 2,
              alignSelf: 'center',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#26282e',
              borderWidth: 1,
              borderColor: '#383a42',
              elevation: 6,
            }}
          >
            {key(tr('Haut', 'Up'), ChevronUp, 19, true, dial * 0.29, true)}
            <View className={row}>
              {key(
                tr('Gauche', 'Left'),
                ChevronLeft,
                21,
                true,
                dial * 0.29,
                true,
              )}
              <Button
                accessibilityLabel={tr('Valider', 'Confirm')}
                className="rounded-full border-[5px] border-[#131418] bg-[#383b43] p-0 active:bg-zinc-600"
                style={{ width: dial * 0.41, height: dial * 0.41 }}
                onPress={() => send(23)}
              >
                <Text className="text-xl font-semibold tracking-widest text-white">
                  OK
                </Text>
              </Button>
              {key(
                tr('Droite', 'Right'),
                ChevronRight,
                22,
                true,
                dial * 0.29,
                true,
              )}
            </View>
            {key(tr('Bas', 'Down'), ChevronDown, 20, true, dial * 0.29, true)}
          </View>
          <View className={row} style={{ paddingHorizontal: w * 0.055 }}>
            {key(tr('Retour', 'Back'), ArrowLeft, 4)}
            {key(tr('Accueil', 'Home'), House, 3)}
            {key(tr('Applications', 'Apps'), LayoutGrid, 284)}
          </View>
          <View className={row}>
            {key(tr('Couper ou rétablir le son', 'Toggle mute'), VolumeX, 164)}
            <View className="flex-row items-center rounded-full bg-[#282a30]">
              {key(
                tr('Baisser le volume', 'Volume down'),
                Minus,
                25,
                true,
                size,
                true,
              )}
              <Text className="text-xs font-bold text-zinc-400">VOL</Text>
              {key(
                tr('Monter le volume', 'Volume up'),
                Plus,
                24,
                true,
                size,
                true,
              )}
            </View>
            {key(tr('Lecture ou pause', 'Play or pause'), Play, 85)}
          </View>
          <View className={row}>
            <Button
              className="h-12 w-[48%] rounded-2xl bg-zinc-100 active:bg-zinc-300"
              onPress={() => send('https://www.netflix.com/')}
            >
              <Text
                style={{ fontWeight: '900', color: '#d90919', fontSize: 17 }}
              >
                NETFLIX
              </Text>
            </Button>
            <Button
              className="h-12 w-[48%] rounded-2xl bg-zinc-100 active:bg-zinc-300"
              onPress={() => send('https://www.youtube.com/')}
            >
              <View className="rounded-md bg-red-600 px-1.5 py-1">
                <Play size={12} color="white" fill="white" />
              </View>
              <Text className="text-base font-bold text-black">YouTube</Text>
            </Button>
          </View>
        </View>
      </ScrollView>
      <Modal
        visible={picker}
        transparent
        animationType="fade"
        onRequestClose={dismiss}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={{ backgroundColor: '#000a' }}
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }}
        >
          <View
            className="gap-4 rounded-t-3xl bg-zinc-900 p-6"
            style={{ paddingBottom: Math.max(32, inset.bottom + 16) }}
          >
            <View className={row}>
              <Text className="shrink text-xl font-semibold text-white">
                {help
                  ? tr('Bien démarrer', 'Getting started')
                  : pairing
                    ? tr('Code de la TV', 'TV code')
                    : busy
                      ? tr('Connexion…', 'Connecting…')
                      : tr('Connecter une TV', 'Connect a TV')}
              </Text>
              <Button
                accessibilityLabel={tr('Fermer', 'Close')}
                className={surface + ' h-12 w-12'}
                onPress={dismiss}
              >
                <X color={white} />
              </Button>
            </View>
            {help ? (
              <>
                {[
                  tr(
                    'Allume ta TV ou ta box Android TV. Connecte ton téléphone au même réseau Wi-Fi.',
                    'Turn on your Android TV or box. Connect your phone to the same Wi-Fi network.',
                  ),
                  tr(
                    'Choisis ta TV dans la liste. Si elle n’apparaît pas, saisis son adresse IP dans Ringpad.',
                    'Select your TV. If it isn’t listed, enter its IP address in Ringpad.',
                  ),
                  tr(
                    'Recopie le code de six caractères affiché sur la télé. Ringpad se reconnectera automatiquement.',
                    'Enter the six characters shown on your TV. Ringpad will reconnect automatically.',
                  ),
                ].map((step, i) => (
                  <View key={i} className="flex-row gap-4">
                    <Text className="text-lg font-bold text-[#74ebbc]">
                      {i + 1}
                    </Text>
                    <Text className="flex-1 text-base leading-6 text-zinc-100">
                      {step}
                    </Text>
                  </View>
                ))}
                <Text className="text-sm text-zinc-400">
                  {tr(
                    'Ringpad garde les données d’appairage sur ce téléphone. Aucun compte, aucune pub.',
                    'Pairing data stays on this phone. No accounts or ads.',
                  )}
                </Text>
                <Button
                  className="h-12 bg-white"
                  onPress={() => setHelp(false)}
                >
                  <Text className="text-black">
                    {tr('Choisir une TV', 'Choose TV')}
                  </Text>
                </Button>
              </>
            ) : (
              <>
                <Text className="text-zinc-300">
                  {!remote
                    ? tr(
                        'La connexion nécessite la version Android compilée.',
                        'Connecting requires the Android build.',
                      )
                    : pairing
                      ? tr(
                          'Saisis les six caractères affichés sur la télé.',
                          'Enter the six characters on your TV.',
                        )
                      : state === 'invalid'
                        ? tr(
                            'Code refusé ou expiré. Relance l’appairage.',
                            'Invalid or expired code. Pair again.',
                          )
                        : state === 'tls'
                          ? tr(
                              'Échec de l’authentification avec la TV. Relance l’appairage.',
                              'TV authentication failed. Pair again.',
                            )
                          : state === 'disconnected'
                            ? tr(
                                'La connexion avec la TV a été interrompue. Réessaie.',
                                'TV disconnected. Try again.',
                              )
                            : state === 'error'
                              ? tr(
                                  'Box inaccessible. Vérifie son adresse et le Wi-Fi.',
                                  'Check the TV address and Wi-Fi.',
                                )
                              : busy
                                ? host
                                : tr(
                                    'Le téléphone et la box doivent être sur le même Wi-Fi.',
                                    'Connect your phone and TV to the same Wi-Fi network.',
                                  )}
                </Text>
                {!!remote &&
                  !busy &&
                  (pairing ? (
                    <>
                      <Input
                        autoFocus
                        className="h-14 border-zinc-600 text-center text-xl tracking-widest text-white"
                        autoCapitalize="characters"
                        autoCorrect={false}
                        value={code}
                        maxLength={6}
                        onChangeText={(s) =>
                          setCode(s.toUpperCase().replace(/[^A-F0-9]/g, ''))
                        }
                      />
                      <Button
                        className="h-12 bg-white"
                        disabled={code.length !== 6}
                        onPress={() => {
                          setState('connecting');
                          remote.confirm(code);
                        }}
                      >
                        <Text className="text-black">
                          {tr('Valider', 'Confirm')}
                        </Text>
                      </Button>
                    </>
                  ) : (
                    <>
                      {devices.map((d) => (
                        <Button
                          key={d.host}
                          className="h-14 justify-start bg-zinc-800"
                          onPress={() => connect(d.host)}
                        >
                          <Tv color={white} />
                          <Text className="text-white">{d.name}</Text>
                        </Button>
                      ))}
                      <Input
                        className="h-12 border-zinc-600 text-white"
                        placeholder={tr(
                          'Adresse IP de la box',
                          'TV IP address',
                        )}
                        placeholderTextColor="#aaa"
                        keyboardType="numbers-and-punctuation"
                        value={host}
                        onChangeText={(value) =>
                          setHost(value.replace(/,/g, '.'))
                        }
                      />
                      <Button
                        className="h-12 bg-white"
                        disabled={!valid}
                        onPress={() => connect(host)}
                      >
                        <Text className="text-black">
                          {tr('Connexion', 'Connect')}
                        </Text>
                      </Button>
                      <Button
                        className="h-12 bg-zinc-800"
                        disabled={!valid}
                        onPress={() => connect(host, true)}
                      >
                        <Text className="text-white">
                          {tr('Nouvel appairage', 'Pair again')}
                        </Text>
                      </Button>
                    </>
                  ))}
                {!busy && !pairing && (
                  <Button
                    variant="ghost"
                    className="h-12"
                    onPress={() => setHelp(true)}
                  >
                    <Text className="text-[#74ebbc]">
                      {tr('Guide de connexion', 'Setup guide')}
                    </Text>
                  </Button>
                )}
              </>
            )}
            {!busy && !pairing && (
              <Button
                variant="ghost"
                className="h-12"
                onPress={() =>
                  Linking.openURL(
                    'https://github.com/machour/ringpad/blob/main/PRIVACY.md',
                  )
                }
              >
                <Text className="text-sm text-zinc-400">
                  {tr('Confidentialité', 'Privacy policy')}
                </Text>
              </Button>
            )}
          </View>
        </ScrollView>
      </Modal>
    </SafeAreaView>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <Controller />
    </SafeAreaProvider>
  );
}
