import { ClerkProvider } from '@clerk/clerk-expo'
import { tokenCache } from '@clerk/clerk-expo/token-cache'
import { Slot } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { StyleSheet, View } from 'react-native'
import '../global.css'

export default function RootLayout() {
  return (
    <ClerkProvider tokenCache={tokenCache}>
      <View style={styles.root}>
        <StatusBar />
        <Slot />
      </View>
    </ClerkProvider>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
})