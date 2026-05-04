import { View, ActivityIndicator } from 'react-native';

// Esta tela é um placeholder — o AuthGuard no _layout.tsx
// redireciona automaticamente para /(auth)/login ou /(app)/dashboard
export default function Index() {
  return (
    <View style={{ flex: 1, backgroundColor: '#0f1d3d', alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" color="#00c853" />
    </View>
  );
}
