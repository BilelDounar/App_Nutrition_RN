import Entypo from '@expo/vector-icons/Entypo';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import '../../global.css';

export default function Layout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        animation: 'fade',
        tabBarActiveTintColor: '#4caf50',
      }}
    >
      <Tabs.Screen name="index" options={{
        title: 'Repas',
        headerTitle(props) {
          return (<Text className='text-lg font-bold'>Mes repas</Text>)
        },
        tabBarIcon: ({ color, size }) => (<MaterialCommunityIcons name="silverware-clean" color={color} size={size} />)
      }} />
      <Tabs.Screen name="add/index" options={{
        title: 'Ajouter',

        headerTitle(props) {
          return (<Text className='text-lg font-bold'>Nouveau repas</Text>)
        },
        tabBarIcon: ({ color, size }) => (< Entypo name="circle-with-plus" color={color} size={size} />)
      }} />
      <Tabs.Screen name="profil" options={{
        title: 'Profil',
        headerShown: false,
        tabBarIcon: ({ color, size }) => (<MaterialCommunityIcons name="account" color={color} size={size} />)
      }} />
      <Tabs.Screen name="[id]" options={{
        href: null,
        headerShown: true,
        title: 'Détail du repas'
      }} />
      <Tabs.Screen name="add/camera" options={{
        href: null,
        headerShown: false,
      }} />
    </Tabs>
  )
}