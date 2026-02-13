import { useClerk } from '@clerk/clerk-expo';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';

export const SignOutButton = () => {
  const { signOut } = useClerk()
  const router = useRouter()

  const handleSignOut = async () => {
    try {
      await signOut()
      router.replace('/')
    } catch (err) {
      console.error(JSON.stringify(err, null, 2))
    }
  }

  return (
    <Pressable onPress={handleSignOut} className='mt-8 border border-red-300 rounded-lg py-3 px-6 items-center justify-center flex-row gap-x-4' >
      <Ionicons name="exit-outline" size={24} color="red" />
      <Text className='text-red-600 font-semibold text-base'>Se déconnecter</Text>
    </Pressable>
  )
}
