import { useCallback, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

type KeyboardAvoiderProps = {
  children: ReactNode;
};

// O KeyboardAvoidingView compara o topo do teclado (absoluto na tela) com a
// própria posição vinda do onLayout (relativa ao pai). Abaixo de header e
// barra de status, a diferença some da conta e o rodapé fica atrás do teclado.
// Com edge-to-edge o adjustResize não redimensiona mais a janela, então essa
// conta é a única coisa que sobe a tela. O offset é a posição real na janela.
export function KeyboardAvoider({ children }: KeyboardAvoiderProps) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [offset, setOffset] = useState(0);

  const measure = useCallback(() => {
    ref.current?.measureInWindow((_x, y) => setOffset(y));
  }, []);

  return (
    <View ref={ref} onLayout={measure} style={styles.flex}>
      {/* StyleSheet, não styled-components: o styled expande `flex: 1` em
          flexGrow/flexShrink/flexBasis, e o `flex: 0` que o
          KeyboardAvoidingView aplica pra encolher não sobrescreve esses -
          ele recebia o evento do teclado e continuava do mesmo tamanho. */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={offset}
      >
        {children}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
