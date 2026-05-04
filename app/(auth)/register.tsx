import {
  View, Text, TextInput, TouchableOpacity,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useAuthStore } from '../../src/store/authStore';
import { colors, radius, shadows, inputDark, cardDark } from '../../src/lib/tokens';

const NICHOS = [
  'Limpeza e Zeladoria', 'TI e Tecnologia', 'Construção Civil',
  'Alimentação e Refeições', 'Segurança Patrimonial',
  'Saúde e Médico-hospitalar', 'Consultoria e Assessoria',
  'Equipamentos e Mobiliário', 'Transporte e Logística',
  'Comunicação e Marketing', 'Outro',
];

function StepIndicator({ step }: { step: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
      {[1, 2].map((s, i) => (
        <View key={s} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{
            width: 34, height: 34, borderRadius: 17,
            backgroundColor: step >= s ? colors.green : colors.darkCard,
            borderWidth: 1.5,
            borderColor: step >= s ? colors.green : colors.darkBorder,
            alignItems: 'center', justifyContent: 'center',
            ...(step === s ? shadows.greenGlow : {}),
          }}>
            {step > s ? (
              <Text style={{ color: colors.white, fontWeight: '800', fontSize: 14 }}>✓</Text>
            ) : (
              <Text style={{ color: step === s ? colors.white : colors.darkTextMuted, fontWeight: '800', fontSize: 14 }}>
                {s}
              </Text>
            )}
          </View>
          {i === 0 && (
            <View style={{
              width: 52, height: 2, marginHorizontal: 6,
              backgroundColor: step === 2 ? colors.green : colors.darkBorder,
              borderRadius: 1,
            }} />
          )}
        </View>
      ))}
    </View>
  );
}

export default function Register() {
  const router = useRouter();
  const { signUp, loading, error, clearError } = useAuthStore();

  const [step, setStep] = useState(1);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [nicho, setNicho] = useState('');
  const [showPass, setShowPass] = useState(false);

  const canNext = !!nome && !!email && password.length >= 6;
  const canSubmit = !!empresa && !!nicho;

  const goNext = () => { clearError(); if (canNext) setStep(2); };

  const handleRegister = async () => {
    if (!canSubmit) return;
    clearError();
    await signUp(email.trim().toLowerCase(), password, nome, empresa, nicho, whatsapp);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.darkBg }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={{
        position: 'absolute', top: -80, right: -80,
        width: 260, height: 260, borderRadius: 130,
        backgroundColor: colors.primary, opacity: 0.5,
      }} />

      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={{ paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40 }}>
          {/* Header */}
          <View style={{ alignItems: 'center', marginBottom: 32 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 6 }}>
              <Text style={{ fontSize: 28, fontWeight: '800', color: colors.white, letterSpacing: -0.5 }}>
                Licita
              </Text>
              <Text style={{ fontSize: 28, fontWeight: '800', color: colors.green, letterSpacing: -0.5 }}>
                Radar
              </Text>
            </View>
            <Text style={{ color: colors.darkTextMuted, fontSize: 14, marginBottom: 24 }}>
              Crie sua conta e comece a ganhar
            </Text>
            <StepIndicator step={step} />
            <Text style={{ color: colors.darkTextMuted, fontSize: 12, marginTop: 8, fontWeight: '600', letterSpacing: 0.5 }}>
              {step === 1 ? 'DADOS DE ACESSO' : 'DADOS DA EMPRESA'}
            </Text>
          </View>

          {/* Card */}
          <View style={{ ...cardDark, padding: 28 }}>
            {error && (
              <View style={{
                backgroundColor: colors.errorBg, borderRadius: radius.md,
                padding: 14, marginBottom: 20,
                borderWidth: 1, borderColor: `${colors.error}40`,
              }}>
                <Text style={{ color: colors.error, fontSize: 13, textAlign: 'center' }}>⚠️  {error}</Text>
              </View>
            )}

            {/* ── ETAPA 1 ── */}
            {step === 1 && (
              <>
                {[
                  { label: 'NOME COMPLETO', val: nome, set: setNome, placeholder: 'João da Silva', kb: 'default' as const, cap: 'words' as const },
                  { label: 'E-MAIL', val: email, set: setEmail, placeholder: 'seu@email.com', kb: 'email-address' as const, cap: 'none' as const },
                ].map(({ label, val, set, placeholder, kb, cap }) => (
                  <View key={label} style={{ marginBottom: 4 }}>
                    <Text style={{ color: colors.darkText, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 8 }}>
                      {label}
                    </Text>
                    <TextInput
                      style={{ ...inputDark(!!val), marginBottom: 16 }}
                      placeholder={placeholder}
                      placeholderTextColor={colors.darkBorder}
                      value={val}
                      onChangeText={(v) => { clearError(); set(v); }}
                      keyboardType={kb}
                      autoCapitalize={cap}
                    />
                  </View>
                ))}

                <Text style={{ color: colors.darkText, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 8 }}>
                  SENHA
                </Text>
                <View style={{ position: 'relative', marginBottom: 8 }}>
                  <TextInput
                    style={{ ...inputDark(!!password), paddingRight: 52 }}
                    placeholder="Mínimo 6 caracteres"
                    placeholderTextColor={colors.darkBorder}
                    value={password}
                    onChangeText={(v) => { clearError(); setPassword(v); }}
                    secureTextEntry={!showPass}
                  />
                  <TouchableOpacity style={{ position: 'absolute', right: 16, top: 15 }} onPress={() => setShowPass(!showPass)}>
                    <Text style={{ fontSize: 18 }}>{showPass ? '🙈' : '👁️'}</Text>
                  </TouchableOpacity>
                </View>
                {password.length > 0 && password.length < 6 && (
                  <Text style={{ color: colors.warning, fontSize: 12, marginBottom: 8 }}>
                    ⚠️ Mínimo de 6 caracteres
                  </Text>
                )}

                <TouchableOpacity
                  style={{
                    backgroundColor: canNext ? colors.green : colors.primaryLight,
                    borderRadius: radius.lg, paddingVertical: 18,
                    alignItems: 'center', marginTop: 16,
                    ...(canNext ? shadows.greenGlow : {}),
                  }}
                  onPress={goNext}
                  disabled={!canNext}
                >
                  <Text style={{ color: colors.white, fontWeight: '800', fontSize: 16 }}>Próximo →</Text>
                </TouchableOpacity>
              </>
            )}

            {/* ── ETAPA 2 ── */}
            {step === 2 && (
              <>
                {[
                  { label: 'NOME DA EMPRESA', val: empresa, set: setEmpresa, placeholder: 'Empresa Ltda.', kb: 'default' as const },
                  { label: 'WHATSAPP (opcional)', val: whatsapp, set: setWhatsapp, placeholder: '(11) 99999-9999', kb: 'phone-pad' as const },
                ].map(({ label, val, set, placeholder, kb }) => (
                  <View key={label}>
                    <Text style={{ color: colors.darkText, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 8 }}>
                      {label}
                    </Text>
                    <TextInput
                      style={{ ...inputDark(!!val), marginBottom: 16 }}
                      placeholder={placeholder}
                      placeholderTextColor={colors.darkBorder}
                      value={val}
                      onChangeText={(v) => { clearError(); set(v); }}
                      keyboardType={kb}
                    />
                  </View>
                ))}

                <Text style={{ color: colors.darkText, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 14 }}>
                  SEU NICHO DE ATUAÇÃO
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 28 }}>
                  {NICHOS.map((n) => (
                    <TouchableOpacity
                      key={n}
                      style={{
                        paddingHorizontal: 14, paddingVertical: 8,
                        borderRadius: radius.full,
                        borderWidth: 1.5,
                        borderColor: nicho === n ? colors.green : colors.darkBorder,
                        backgroundColor: nicho === n ? colors.greenBg : 'transparent',
                      }}
                      onPress={() => setNicho(n)}
                    >
                      <Text style={{
                        color: nicho === n ? colors.green : colors.darkTextMuted,
                        fontSize: 13, fontWeight: nicho === n ? '700' : '400',
                      }}>
                        {n}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <TouchableOpacity
                    style={{
                      flex: 1, borderRadius: radius.lg, paddingVertical: 18,
                      alignItems: 'center', borderWidth: 1.5,
                      borderColor: colors.darkBorder,
                    }}
                    onPress={() => setStep(1)}
                    disabled={loading}
                  >
                    <Text style={{ color: colors.darkTextMuted, fontWeight: '700', fontSize: 15 }}>← Voltar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={{
                      flex: 2, borderRadius: radius.lg, paddingVertical: 18,
                      alignItems: 'center',
                      backgroundColor: (!canSubmit || loading) ? colors.primaryLight : colors.green,
                      ...(!canSubmit || loading ? {} : shadows.greenGlow),
                    }}
                    onPress={handleRegister}
                    disabled={!canSubmit || loading}
                  >
                    {loading ? (
                      <ActivityIndicator color={colors.white} />
                    ) : (
                      <Text style={{ color: colors.white, fontWeight: '800', fontSize: 16 }}>Criar Conta 🚀</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>

          <TouchableOpacity style={{ marginTop: 28, alignItems: 'center' }} onPress={() => router.back()}>
            <Text style={{ color: colors.darkText, fontSize: 15 }}>
              Já tem conta?{' '}
              <Text style={{ color: colors.green, fontWeight: '700' }}>Fazer login</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
