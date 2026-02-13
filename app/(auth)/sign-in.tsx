import { useSignIn } from '@clerk/clerk-expo'
import type { EmailCodeFactor } from '@clerk/types'
import { Link, useRouter } from 'expo-router'
import * as React from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'

const styles = StyleSheet.create({
  scrollContentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
})

const getErrorMessage = (err: unknown, fallback: string) => {
  if (!err) return fallback
  if (typeof err === 'string') return err

  if (typeof err === 'object') {
    const errorObj = err as {
      message?: string
      errors?: Array<{ message?: string }>
    }
    const clerkMessage = errorObj.errors?.[0]?.message
    if (clerkMessage) return clerkMessage
    if (errorObj.message) return errorObj.message
  }

  return fallback
}

export default function SignInPage() {
  const { signIn, setActive, isLoaded } = useSignIn()
  const router = useRouter()

  const [emailAddress, setEmailAddress] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [code, setCode] = React.useState('')
  const [showEmailCode, setShowEmailCode] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [isLoading, setIsLoading] = React.useState(false)

  const onSignInPress = React.useCallback(async () => {
    if (!isLoaded || isLoading) return

    setErrorMessage(null)
    setIsLoading(true)

    try {
      const signInAttempt = await signIn.create({
        identifier: emailAddress,
        password,
      })

      if (signInAttempt.status === 'complete') {
        await setActive({
          session: signInAttempt.createdSessionId,
          navigate: async ({ session }) => {
            if (session?.currentTask) {
              console.log(session?.currentTask)
              return
            }
            router.replace('/')
          },
        })
      } else if (signInAttempt.status === 'needs_second_factor') {
        const emailCodeFactor = signInAttempt.supportedSecondFactors?.find(
          (factor): factor is EmailCodeFactor => factor.strategy === 'email_code',
        )

        if (emailCodeFactor) {
          await signIn.prepareSecondFactor({
            strategy: 'email_code',
            emailAddressId: emailCodeFactor.emailAddressId,
          })
          setShowEmailCode(true)
        }
      } else {
        setErrorMessage(
          'Une étape supplémentaire est requise. Veuillez réessayer.',
        )
      }
    } catch (err) {
      setErrorMessage(
        getErrorMessage(
          err,
          'Erreur de connexion. Vérifiez votre réseau et réessayez.',
        ),
      )
      console.error(JSON.stringify(err, null, 2))
    } finally {
      setIsLoading(false)
    }
  }, [isLoaded, signIn, setActive, router, emailAddress, password, isLoading])

  const onVerifyPress = React.useCallback(async () => {
    if (!isLoaded || isLoading) return

    setErrorMessage(null)
    setIsLoading(true)

    try {
      const signInAttempt = await signIn.attemptSecondFactor({
        strategy: 'email_code',
        code,
      })

      if (signInAttempt.status === 'complete') {
        await setActive({
          session: signInAttempt.createdSessionId,
          navigate: async ({ session }) => {
            if (session?.currentTask) {
              console.log(session?.currentTask)
              return
            }
            router.replace('/')
          },
        })
      } else {
        setErrorMessage('Code invalide. Vérifiez et réessayez.')
      }
    } catch (err) {
      setErrorMessage(
        getErrorMessage(err, 'Impossible de vérifier le code pour le moment.'),
      )
      console.error(JSON.stringify(err, null, 2))
    } finally {
      setIsLoading(false)
    }
  }, [isLoaded, signIn, setActive, router, code, isLoading])

  if (showEmailCode) {
    return (
      <View className="flex-1 bg-white">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            contentContainerStyle={styles.scrollContentContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View className="items-center">
              <View className="w-16 h-16 rounded-full bg-blue-50 items-center justify-center mb-4">
                <Text className="text-2xl">✉️</Text>
              </View>
              <Text className="text-2xl font-bold text-gray-900 text-center mb-2">Vérification</Text>
              <Text className="text-sm text-gray-500 text-center mb-6 leading-5">
                Un code de vérification a été envoyé à votre email.
              </Text>

              {errorMessage && (
                <View className="bg-red-50 rounded-lg border border-red-300 py-2.5 px-3 mb-4">
                  <Text className="text-red-600 text-xs leading-4 text-center">{errorMessage}</Text>
                </View>
              )}

              <TextInput
                className="border border-gray-300 rounded-lg px-4 py-3 text-base bg-white text-gray-900 mb-4 w-full"
                value={code}
                placeholder="Code de vérification"
                placeholderTextColor="#9CA3AF"
                onChangeText={(code) => {
                  setCode(code)
                  if (errorMessage) setErrorMessage(null)
                }}
                keyboardType="numeric"
                editable={!isLoading}
              />

              <Pressable
                onPress={onVerifyPress}
                disabled={!code || isLoading}
                className={`bg-blue-500 py-3 px-6 rounded-lg items-center mt-2 shadow-lg ${(!code || isLoading) ? 'opacity-60' : ''}`}
              >
                <Text className="text-white font-bold text-base">
                  {isLoading ? 'Vérification...' : 'Vérifier'}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    )
  }

  return (
    <View className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={styles.scrollContentContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View className="items-center py-10">
            <Text className="text-4xl font-black text-primary mb-2">NutriTrack</Text>
            <Text className="text-base text-gray-500 font-normal">Connexion</Text>
          </View>

          {/* Form Card */}
          <View>
            {errorMessage && (
              <View className="bg-red-50 rounded-lg border border-red-300 py-2.5 px-3 mb-4">
                <Text className="text-red-600 text-xs leading-4 text-center">{errorMessage}</Text>
              </View>
            )}

            {/* Email Input */}
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3 text-base bg-white text-gray-900 mb-4"
              autoCapitalize="none"
              value={emailAddress}
              placeholder="Email"
              placeholderTextColor="#9CA3AF"
              onChangeText={(email) => {
                setEmailAddress(email)
                if (errorMessage) setErrorMessage(null)
              }}
              keyboardType="email-address"
              editable={!isLoading}
            />

            {/* Password Input */}
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3 text-base bg-white text-gray-900 mb-4"
              value={password}
              placeholder="Mot de passe"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={true}
              onChangeText={(pwd) => {
                setPassword(pwd)
                if (errorMessage) setErrorMessage(null)
              }}
              editable={!isLoading}
            />

            {/* Sign In Button */}
            <Pressable
              onPress={onSignInPress}
              disabled={!emailAddress || !password || isLoading}
              className={`bg-primary py-3 px-6 rounded-lg items-center mt-2 shadow-lg ${(!emailAddress || !password || isLoading) ? 'opacity-60' : ''}`}
            >
              <Text className="text-white font-bold text-base">
                {isLoading ? 'Connexion...' : 'Se connecter'}
              </Text>
            </Pressable>
          </View>

          {/* Sign Up Link */}
          <View className="flex-row justify-center items-center mt-5">
            <Text className="text-gray-500 text-sm">Pas encore de compte ? </Text>
            <Link href="/sign-up">
              <Text className="text-primary text-sm font-bold ml-1">S'inscrire</Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

