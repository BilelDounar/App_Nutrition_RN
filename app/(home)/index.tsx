import ObjectifCal from '@/components/modal/ObjectifCal';
import { SignedIn, SignedOut } from '@clerk/clerk-expo';
import AntDesign from '@expo/vector-icons/AntDesign';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { Link, Redirect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

interface MealProduct {
  nutriments?: {
    proteins_100g?: number;
    carbohydrates_100g?: number;
    fat_100g?: number;
  };
}

interface Meal {
  id: string;
  mealType: string;
  createdAt: number;
  totalCalories: number;
  itemsCount: number;
  products?: MealProduct[];
}

const STORAGE_KEY_MEALS = '@repas';
const STORAGE_KEY_GOAL = '@objectif_calories';

export default function HomePage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [goal, setGoal] = useState(2000);
  const [goalInput, setGoalInput] = useState('2000');
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);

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

  const loadGoal = useCallback(async () => {
    try {
      const storedGoal = await AsyncStorage.getItem(STORAGE_KEY_GOAL);
      if (!storedGoal) return;
      const parsed = Number(storedGoal);
      if (!Number.isNaN(parsed) && parsed > 0) {
        setGoal(parsed);
        setGoalInput(String(parsed));
      }
    } catch (error) {
      console.error('Erreur chargement objectif:', error);
    }
  }, []);

  const handleSetGoal = useCallback(async (value: number) => {
    setGoal(value);
    setGoalInput(String(value));
    try {
      await AsyncStorage.setItem(STORAGE_KEY_GOAL, String(value));
    } catch (error) {
      console.error('Erreur sauvegarde objectif:', error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMeals();
      loadGoal();
    }, [loadMeals, loadGoal])
  );

  const renderMeal = ({ item }: { item: Meal }) => (
    <Link href={{ pathname: '/(home)/[id]', params: { id: item.id } }} asChild>
      <Pressable className="bg-white rounded-2xl shadow-sm px-4 py-4 mb-3">
        <View className="flex-row justify-between items-start">
          <Text className="text-lg font-bold text-black">{item.mealType}</Text>
          <Text className="text-lg font-bold text-primary">
            {Math.round(item.totalCalories)} kcal
          </Text>
        </View>
        <View className="flex-row justify-between items-center mt-1">
          <Text className="text-xs text-gray-400">
            {item.itemsCount} aliment{item.itemsCount > 1 ? 's' : ''}
          </Text>
        </View>
      </Pressable>
    </Link>
  );

  const today = new Date();
  const mealsToday = meals.filter((meal) => {
    const date = new Date(meal.createdAt);
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  });

  const totalCalories = mealsToday.reduce((sum, meal) => sum + meal.totalCalories, 0);
  const macrosTotals = mealsToday.reduce(
    (totals, meal) => {
      const products = meal.products || [];
      const next = products.reduce(
        (acc, product) => {
          const nutriments = product.nutriments || {};
          return {
            protein: acc.protein + (nutriments.proteins_100g || 0),
            carbs: acc.carbs + (nutriments.carbohydrates_100g || 0),
            fat: acc.fat + (nutriments.fat_100g || 0),
          };
        },
        { protein: 0, carbs: 0, fat: 0 }
      );

      return {
        protein: totals.protein + next.protein,
        carbs: totals.carbs + next.carbs,
        fat: totals.fat + next.fat,
      };
    },
    { protein: 0, carbs: 0, fat: 0 }
  );
  const progress = Math.min((totalCalories / goal) * 100, 100);

  return (
    <View className='flex-1 bg-background' >
      <SignedOut>
        <Redirect href="/(auth)/sign-in" />
      </SignedOut>

      <SignedIn>
        <View className='flex-1 px-4 pt-6 relative'>

          <View className='shadow-sm px-4 py-4 mb-3 bg-white rounded-2xl'>
            <View className='flex-row justify-between items-start mb-2'>
              <Text className='text-lg font-semibold text-black'>Objectif du jour</Text>
              <Pressable
                onPress={() => {
                  setGoalInput(String(goal));
                  setIsGoalModalOpen(true);
                }}
                className='p-1 rounded-full'
              >
                <Ionicons name="pencil" size={24} color="gray" />
              </Pressable>
            </View>
            <View className='flex-row items-center'>
              <Text className='text-xl text-primary font-bold'>{Math.round(totalCalories)} </Text>
              <Text className='text-xl text-gray-500'>/ {goal} kcal</Text>
            </View>
            <View className='flex-row items-center mt-4'>
              <View className='flex-1 w-full h-3 bg-gray-200 rounded-full overflow-hidden'>
                <View
                  className='h-3 bg-primary rounded-full'
                  style={{ width: `${progress}%` }}
                />
              </View>
            </View>

          </View>

          <View className='flex-row justify-between items-end-safe mb-4'>
            <Text className='text-base font-bold text-black'>Aujourd'hui</Text>
            <View className='flex-col items-end'>
              <Text className='text-xs font-bold text-primary'>{totalCalories} kcal</Text>
              <Text className='text-xs font-bold text-gray-300'>
                P: {Math.round(macrosTotals.protein)}g • G : {Math.round(macrosTotals.carbs)}g • L : {Math.round(macrosTotals.fat)}g
              </Text>
            </View>
          </View>

          {mealsToday.length === 0 ? (
            <View className='flex-1 justify-center items-center'>
              <MaterialCommunityIcons name="silverware-clean" size={80} color="lightgray" />
              <View className='mt-4'>
                <Text className='text-lg font-bold text-gray-700'>Aucun repas enregistré</Text>
                <Text className='text-xs font-bold text-gray-300 '>Commencez par ajouter un repas !</Text>
              </View>
            </View>
          ) : (
            <FlatList
              data={mealsToday}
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

          <ObjectifCal
            isGoalModalOpen={isGoalModalOpen}
            setIsGoalModalOpen={setIsGoalModalOpen}
            goalInput={goalInput}
            setGoalInput={setGoalInput}
            setGoal={handleSetGoal}
          />
        </View>
      </SignedIn>
    </View>
  )
}
