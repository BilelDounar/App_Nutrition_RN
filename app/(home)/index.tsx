import { SignedIn, SignedOut } from '@clerk/clerk-expo';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { Link, Redirect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

interface Meal {
  id: string;
  mealType: string;
  createdAt: number;
  totalCalories: number;
  itemsCount: number;
}

const STORAGE_KEY_MEALS = '@repas';

export default function HomePage() {
  const [meals, setMeals] = useState<Meal[]>([]);

  const loadMeals = useCallback(async () => {
    try {
      const storedMeals = await AsyncStorage.getItem(STORAGE_KEY_MEALS);
      const parsed: Meal[] = storedMeals ? JSON.parse(storedMeals) : [];
      setMeals(parsed);
    } catch (error) {
      console.error('Erreur chargement repas:', error);
      setMeals([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMeals();
    }, [loadMeals])
  );

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const renderMeal = ({ item }: { item: Meal }) => (
    <Link href={{ pathname: '/(home)/[id]', params: { id: item.id } }} asChild>
      <Pressable className="bg-white rounded-2xl px-4 py-4 mb-3">
        <View className="flex-row justify-between items-start">
          <Text className="text-lg font-bold text-black">{item.mealType}</Text>
          <Text className="text-lg font-bold text-primary">
            {Math.round(item.totalCalories)} kcal
          </Text>
        </View>
        <View className="flex-row justify-between items-center mt-1">
          <Text className="text-xs text-gray-400">{formatDate(item.createdAt)}</Text>
          <Text className="text-xs text-gray-400">
            {item.itemsCount} aliment{item.itemsCount > 1 ? 's' : ''}
          </Text>
        </View>
      </Pressable>
    </Link>
  );

  return (
    <View className='flex-1 bg-background' >
      <SignedOut>
        <Redirect href="/(auth)/sign-in" />
      </SignedOut>

      <SignedIn>
        <View className='flex-1 px-4 pt-6 relative'>
          {meals.length === 0 ? (
            <View className='flex-1 justify-center items-center'>
              <MaterialCommunityIcons name="silverware-clean" size={80} color="lightgray" />
              <View className='mt-4'>
                <Text className='text-lg font-bold text-gray-700'>Aucun repas enregistré</Text>
                <Text className='text-xs font-bold text-gray-300 '>Commencez par ajouter un repas !</Text>
              </View>
            </View>
          ) : (
            <FlatList
              data={meals}
              keyExtractor={(item) => item.id}
              renderItem={renderMeal}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 120 }}
            />
          )}

          <Link href="/(home)/add" className='absolute bottom-3 right-3'>
            <View className=' flex-row justify-center items-center h-16 w-16 bg-primary rounded-full shadow-lg'>
              <AntDesign name="plus" size={24} color="white" />
            </View>
          </Link>
        </View>
      </SignedIn>
    </View>
  )
}
