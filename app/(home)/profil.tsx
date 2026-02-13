import { SignOutButton } from '@/components/sign-out-button'
import { SignedIn, SignedOut, useSession, useUser } from '@clerk/clerk-expo'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'
import { Redirect, useRouter } from 'expo-router'
import * as React from 'react'
import { Text, View } from 'react-native'

export default function HomePage() {
  const { user } = useUser()
  const { session } = useSession()
  const router = useRouter()
  console.log(session?.currentTask)

  return (
    <View className='bg-background flex-1' >
      <SignedOut>
        <Redirect href="/(auth)/sign-in" />
      </SignedOut>

      <SignedIn>

        <View className='flex-1 bg-background mt-10'>
          <View className='p-4'>
            <View >
              <Text className='text-2xl font-bold'>Bonjour {user?.firstName ||
                user?.emailAddresses[0].emailAddress.split('@')[0] ||
                'Utilisateur'},</Text>
            </View>
            <View className='w-full py-5 shadow-lg justify-center items-center mt-4 rounded-lg'>
              <View className='rounded-full bg-[#4caf4f20] h-18 w-18 justify-center items-center'>
                <MaterialCommunityIcons name="account" color="#4caf50" size={34} />
              </View>
              <Text className='text-black text-base font-bold mt-2'>{user?.emailAddresses[0].emailAddress ||
                'Utilisateur'}</Text>
            </View>

            <SignOutButton />
          </View>


        </View>



      </SignedIn>
    </View>
  )
}
