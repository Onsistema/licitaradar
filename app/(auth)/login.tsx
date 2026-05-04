import {
  View, Text, TextInput, TouchableOpacity,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useAuthStore } from '../../src/store/authStore';
import { colors, radius, shadows, inputDark } from '../../src/lib/tokens';

/** Componente de logo inline — "Licita" navy + "Radar" verde, tagline */
function LogoMark() {
  return (
    <View style={{ alignItems: 'center', marginBottom: 40 }}>
      {/* Ícone radar */}
      <View style={{
        width: 80, height: 80, marginBottom: 16,
        alignItems: 'center', justifyContent: 'center',
      }}>
        {/* Anéis concêntricos */}
        {[72, 54, 36, 20].map((size, i) => (
          <View key={i} style={{
            position: 'absolute',
            width: size, height: size, borderRadius: size / 2,
            borderWidth: i === 0 ? 2 : 1,
            borderColor: i === 0 ? colors.primary : colors.green,
            opacity: i === 0 ? 1 : 0.4 + i * 0.1,
          }} />
        ))}
        {/* Braço do radar */}
        <View style={{
          position: 'absolute',
          width: 2, height: 28,
          backgroundColor: colors.green,
          borderRadius: 1,
          bottom: '50%',
          transformOrigin: 'bottom center',
          transform: [{ rotate: '-40deg' }],
        }} />
        {/* Centro */}
        <View style={{
          width: 10, height: 10, borderRadius: 5,
          backgroundColor: colors.green,
          ...shadows.greenGlow,
        }} />
        {/* Ponto detectado */}
        <View style={{
          position: 'absolute', top: 10, right: 14,
          width: 8, height: 8, borderRadius: 4,
          backgroundColor: colors.green,
        }} />
      </View>

      {/* Logotipo texto */}
      <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
        <Text style={{
          fontSize: 34, fontWeight: '800',
          color: colors.white, letterSpacing: -1,
        }}>
          Licita
        </Text>
        <Text style={{
          fontSize: 34, fontWeight: '800',
          color: colors.green, letterSpacing: -1,
        }}>
          Radar
        </Text>
      </View>

      {/* Tagline */}
      <View style={{ flexDirection: 'row', marginTop: 6, gap: 6 }}>
        {['ENCONTRE.', 'MONITORE.'].map(w => (
          <Text key={w} style={{ color: colors.darkText, fontSize: 11, fontWeight: '600', letterSpacing: 1.5 }}>
            {w}
          </Text>
        ))}
        <Text style={{ color: colors.green, fontSize: 11, fontWeight: '700', letterSpacing: 1.5 }}>
          GANHE.
        </Text>
      </View>
    </View>
  );
}

export default function Login() {
  const router = useRouter();
  const { signIn, loading, error, clearError } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return;
    clearError();
    await signIn(email.trim().toLowerCase(), password);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.darkBg }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Elementos decorativos de fundo */}
      <View style={{
        position: 'absolute', top: -120, right: -120,
        width: 360, height: 360, borderRadius: 180,
        backgroundColor: colors.primary, opacity: 0.5,
      }} />
      <View style={{
        position: 'absolute', bottom: -80, left: -80,
        width: 240, height: 240, borderRadius: 120,
        backgroundColor: colors.green, opacity: 0.04,
      }} />
      {/* Anel radar decorativo */}
      <View style={{
        position: 'absolute', bottom: 60, right: -60,
        width: 200, height: 200, borderRadius: 100,
        borderWidth: 1, borderColor: colors.green, opacity: 0.08,
      }} />

      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ paddingHorizontal: 24, paddingVertical: 48 }}>
          <LogoMark />

          {/* Card de Login */}
          <View style={{
            backgroundColor: colors.darkCard,
            borderRadius: radius['2xl'],
            padding: 28,
            borderWidth: 1,
            borderColor: colors.darkBorder,
            ...shadows.card,
          }}>
            <Text style={{
              fontSize: 22, fontWeight: '700',
              color: colors.white, marginBottom: 4,
            }}>
              Bem-vindo de volta 👋
            </Text>
            <Text style={{ color: colors.darkTextMuted, fontSize: 14, marginBottom: 28 }}>
              Acesse sua conta e monitore oportunidades
            </Text>

            {/* Erro */}
            {error && (
              <View style={{
                backgroundColor: colors.errorBg,
                borderRadius: radius.md,
                padding: 14, marginBottom: 20,
                borderWidth: 1, borderColor: `${colors.error}40`,
              }}>
                <Text style={{ color: colors.error, fontSize: 13, textAlign: 'center' }}>
                  ⚠️  {error}
                </Text>
              </View>
            )}

            {/* Email */}
            <Text style={{
              color: colors.darkText, fontSize: 11,
              fontWeight: '700', letterSpacing: 1, marginBottom: 8,
            }}>
              E-MAIL
            </Text>
            <TextInput
              style={inputDark(!!email)}
              placeholder="seu@email.com"
              placeholderTextColor={colors.darkBorder}
              value={email}
              onChangeText={(v) => { clearError(); setEmail(v); }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />

            {/* Senha */}
            <Text style={{
              color: colors.darkText, fontSize: 11,
              fontWeight: '700', letterSpacing: 1, marginBottom: 8, marginTop: 8,
            }}>
              SENHA
            </Text>
            <View style={{ position: 'relative', marginBottom: 32 }}>
              <TextInput
                style={{ ...inputDark(!!password), paddingRight: 52 }}
                placeholder="••••••••"
                placeholderTextColor={colors.darkBorder}
                value={password}
                onChangeText={(v) => { clearError(); setPassword(v); }}
                secureTextEntry={!showPass}
              />
              <TouchableOpacity
                style={{ position: 'absolute', right: 16, top: 15 }}
                onPress={() => setShowPass(!showPass)}
              >
                <Text style={{ fontSize: 18 }}>{showPass ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>

            {/* CTA */}
            <TouchableOpacity
              style={{
                backgroundColor: loading ? colors.primaryLight : colors.green,
                borderRadius: radius.lg,
                paddingVertical: 18,
                alignItems: 'center',
                ...(loading ? {} : shadows.greenGlow),
              }}
              onPress={handleLogin}
              disabled={loading || !email || !password}
            >
              {loading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={{ color: colors.white, fontWeight: '800', fontSize: 16, letterSpacing: 0.3 }}>
                  Entrar na Plataforma →
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Link cadastro */}
          <TouchableOpacity
            style={{ marginTop: 28, alignItems: 'center' }}
            onPress={() => router.push('/(auth)/register')}
          >
            <Text style={{ color: colors.darkText, fontSize: 15 }}>
              Não tem conta?{' '}
              <Text style={{ color: colors.green, fontWeight: '700' }}>
                Cadastre-se grátis
              </Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
