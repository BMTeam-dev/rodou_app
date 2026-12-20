import { useCallback, useState } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FAB } from 'react-native-paper';
import { colors } from '../../configs/colors';
import type { ScreensTypes } from '../../navigation/screensTypes';

type RecordRoute = 'QuickShift' | 'Refuel' | 'Expense';

// Os registros fora do turno ao vivo (docs/05, navegação). Iniciar e encerrar
// turno não entram aqui: ficam no botão principal da tela Hoje (T3).
const RECORD_ACTIONS: ReadonlyArray<{ route: RecordRoute; label: string; icon: string }> = [
  { route: 'QuickShift', label: 'Turno já encerrado', icon: 'clock-check-outline' },
  { route: 'Refuel', label: 'Abastecimento', icon: 'gas-station-outline' },
  { route: 'Expense', label: 'Despesa', icon: 'receipt-text-outline' },
];

// Botão flutuante "+" de Hoje e Histórico (docs/05). Fica dentro da tela, e
// não num Portal, para não aparecer por cima das outras abas.
export function AddRecordButton() {
  const navigation = useNavigation<NativeStackNavigationProp<ScreensTypes>>();
  const [open, setOpen] = useState(false);

  // Com o menu aberto, o "voltar" do Android fecha o menu em vez de sair do
  // app (Hoje e Histórico são a raiz da pilha).
  useFocusEffect(
    useCallback(() => {
      if (!open) {
        return undefined;
      }
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        setOpen(false);
        return true;
      });
      return () => subscription.remove();
    }, [open]),
  );

  // Ao trocar de aba ou abrir um registro, o menu não fica aberto esperando
  // a volta.
  useFocusEffect(useCallback(() => () => setOpen(false), []));

  return (
    <FAB.Group
      open={open}
      visible
      icon={open ? 'close' : 'plus'}
      accessibilityLabel={open ? 'Fechar menu de registros' : 'Adicionar registro'}
      onStateChange={({ open: isOpen }) => setOpen(isOpen)}
      color={colors.base.darkest}
      fabStyle={{ backgroundColor: colors.brand.accent }}
      backdropColor={colors.transparency.backdrop}
      actions={RECORD_ACTIONS.map(action => ({
        icon: action.icon,
        label: action.label,
        onPress: () => navigation.navigate(action.route),
        color: colors.brand.accent,
        style: { backgroundColor: colors.base.primary },
        labelTextColor: colors.auxiliary.white,
        labelStyle: { fontSize: 16 },
        size: 'medium' as const,
      }))}
    />
  );
}
