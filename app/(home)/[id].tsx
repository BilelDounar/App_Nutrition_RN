import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Image, Pressable, Text, View } from 'react-native';

interface Product {
    code: string;
    product_name: string;
    product_name_fr: string;
    product_name_en: string;
    brands: string;
    image_url: string;
    nutriments: {
        'energy-kcal_100g'?: number;
        proteins_100g?: number;
        carbohydrates_100g?: number;
        fat_100g?: number;
    };
}

interface AddedProduct extends Product {
    addedAt: number;
}

interface Meal {
    id: string;
    mealType: string;
    products: AddedProduct[];
    createdAt: number;
    totalCalories: number;
    itemsCount: number;
}

const STORAGE_KEY_MEALS = '@repas';

const getProductName = (product: Product): string => {
    return (
        product.product_name?.trim() ||
        product.product_name_fr?.trim() ||
        product.product_name_en?.trim() ||
        'Produit sans nom'
    );
};

const computeTotals = (products: AddedProduct[]) => {
    return products.reduce(
        (totals, product) => {
            const nutriments = product.nutriments || {};
            return {
                calories: totals.calories + (nutriments['energy-kcal_100g'] || 0),
                protein: totals.protein + (nutriments.proteins_100g || 0),
                carbs: totals.carbs + (nutriments.carbohydrates_100g || 0),
                fat: totals.fat + (nutriments.fat_100g || 0),
            };
        },
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
};

export default function Detail() {
    const { id } = useLocalSearchParams<{ id?: string }>();
    const [meal, setMeal] = useState<Meal | null>(null);

    const loadMeal = useCallback(async () => {
        try {
            const storedMeals = await AsyncStorage.getItem(STORAGE_KEY_MEALS);
            const meals: Meal[] = storedMeals ? JSON.parse(storedMeals) : [];
            const selected = meals.find((item) => item.id === id) || null;
            setMeal(selected);
        } catch (error) {
            console.error('Erreur chargement repas:', error);
            setMeal(null);
        }
    }, [id]);

    useFocusEffect(
        useCallback(() => {
            loadMeal();
        }, [loadMeal])
    );

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const handleDeleteMeal = async () => {
        Alert.alert('Supprimer le repas', 'Confirmer la suppression de ce repas ?', [
            { text: 'Annuler', style: 'cancel' },
            {
                text: 'Supprimer',
                style: 'destructive',
                onPress: async () => {
                    try {
                        const storedMeals = await AsyncStorage.getItem(STORAGE_KEY_MEALS);
                        const meals: Meal[] = storedMeals ? JSON.parse(storedMeals) : [];
                        const updatedMeals = meals.filter((item) => item.id !== id);
                        await AsyncStorage.setItem(STORAGE_KEY_MEALS, JSON.stringify(updatedMeals));
                        router.back();
                    } catch (error) {
                        console.error('Erreur suppression repas:', error);
                        Alert.alert('Erreur', 'Impossible de supprimer ce repas.');
                    }
                },
            },
        ]);
    };

    if (!meal) {
        return (
            <View className="flex-1 justify-center items-center bg-background px-6">
                <Text className="text-lg font-bold text-gray-700">Repas introuvable</Text>
                <Text className="text-xs font-bold text-gray-400 mt-2">
                    Ce repas n'existe plus.
                </Text>
            </View>
        );
    }

    const totals = computeTotals(meal.products);

    return (
        <View className="flex-1 bg-background px-4 pt-4">

            <Text className="text-xl font-bold text-black">{meal.mealType}</Text>
            <Text className="text-xs text-gray-400">{formatDate(meal.createdAt)}</Text>

            <View className="flex-col justify-start items-start mt-2 shadow-lg p-4 bg-white rounded-2xl mb-4">

                <Text className="text-lg font-bold text-black mb-4">
                    Total Nutritionnel
                </Text>
                <View className="flex-row items-center gap-x-2">
                    <View className="border-2 border-primary rounded-2xl flex-1 max-h-15 px-1 py-4 justify-center items-center">
                        <Text className="text-xs font-bold text-primary">
                            {Math.round(totals.calories)} kcal
                        </Text>
                        <Text className="text-xs font-medium text-gray-500">
                            Calories
                        </Text>
                    </View>
                    <View className="border-2 border-blue-500 rounded-2xl flex-1 max-h-15 px-1 py-4 justify-center items-center">
                        <Text className="text-xs font-semibold text-blue-500">
                            {Math.round(totals.protein)} g
                        </Text>
                        <Text className="text-xs font-medium text-gray-500">
                            Proteines
                        </Text>
                    </View>
                    <View className="border-2 border-orange-300 rounded-2xl flex-1 max-h-15 px-1 py-4 justify-center items-center">
                        <Text className="text-xs font-semibold text-orange-300">
                            {Math.round(totals.carbs)} g
                        </Text>
                        <Text className="text-xs font-medium text-gray-500">
                            Glucides
                        </Text>
                    </View>
                    <View className="border-2 border-red-400 rounded-2xl flex-1 max-h-15 px-1 py-4 justify-center items-center">
                        <Text className="text-xs font-semibold text-red-400">
                            {Math.round(totals.fat)} g
                        </Text>
                        <Text className="text-xs font-medium text-gray-500">
                            Lipides
                        </Text>
                    </View>

                </View>
            </View>

            <Text className="text-base font-bold text-black mb-3">Aliments ({meal.products.length})</Text>

            <FlatList
                data={meal.products}
                keyExtractor={(item) => `${item.code}-${item.addedAt}`}
                renderItem={({ item }) => {
                    const name = getProductName(item);
                    const nutriments = item.nutriments || {};
                    const kcal = nutriments['energy-kcal_100g'] || 0;
                    const protein = nutriments.proteins_100g || 0;
                    const carbs = nutriments.carbohydrates_100g || 0;
                    const fat = nutriments.fat_100g || 0;

                    return (
                        <View className="flex-col items-center bg-white rounded-2xl px-3 py-3 mb-4">
                            <View className="flex-row items-center bg-white rounded-2xl px-3 py-3 mb-2">
                                <Image
                                    source={
                                        item.image_url
                                            ? { uri: item.image_url }
                                            : { uri: 'https://via.placeholder.com/100x100.png?text=?' }
                                    }
                                    className="h-12 w-12 rounded-xl bg-gray-100"
                                    resizeMode="contain"
                                />
                                <View className="ml-3 flex-1">
                                    <Text className="text-base font-bold text-black" numberOfLines={2} ellipsizeMode="tail">
                                        {name}
                                    </Text>
                                    <Text className="text-xs text-gray-400 mt-0.5" numberOfLines={1}>
                                        {item.brands || 'Marque inconnue'}
                                    </Text>
                                </View>
                            </View>
                            <View className="flex-row items-center gap-x-2">
                                <View className="border-2 border-primary rounded-2xl flex-1 max-h-15 px-1 py-4 justify-center items-center">
                                    <Text className="text-xs font-bold text-primary">
                                        {Math.round(kcal)} kcal
                                    </Text>
                                    <Text className="text-xs font-medium text-gray-500">
                                        Calories
                                    </Text>
                                </View>
                                <View className="border-2 border-blue-500 rounded-2xl flex-1 max-h-15 px-1 py-4 justify-center items-center">
                                    <Text className="text-xs font-semibold text-blue-500">
                                        {Math.round(protein)} g
                                    </Text>
                                    <Text className="text-xs font-medium text-gray-500">
                                        Proteines
                                    </Text>
                                </View>
                                <View className="border-2 border-orange-300 rounded-2xl flex-1 max-h-15 px-1 py-4 justify-center items-center">
                                    <Text className="text-xs font-semibold text-orange-300">
                                        {Math.round(carbs)} g
                                    </Text>
                                    <Text className="text-xs font-medium text-gray-500">
                                        Glucides
                                    </Text>
                                </View>
                                <View className="border-2 border-red-400 rounded-2xl flex-1 max-h-15 px-1 py-4 justify-center items-center">
                                    <Text className="text-xs font-semibold text-red-400">
                                        {Math.round(fat)} g
                                    </Text>
                                    <Text className="text-xs font-medium text-gray-500">
                                        Lipides
                                    </Text>
                                </View>

                            </View>
                        </View>);
                }}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 10 }}
            />


            <Pressable
                onPress={handleDeleteMeal}
                className=" bg-red-500 px-3 mb-2 rounded-2xl justify-center items-center py-4"
            >
                <Text className="text-xs font-semibold text-white">Supprimer</Text>
            </Pressable>
        </View >
    );
}
