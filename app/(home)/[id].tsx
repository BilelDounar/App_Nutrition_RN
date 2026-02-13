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

    return (
        <View className="flex-1 bg-background px-4 pt-6">
            <View className="flex-row justify-between items-center mb-4">
                <Text className="text-base font-bold text-black">Detail du repas</Text>
                <Pressable
                    onPress={handleDeleteMeal}
                    className="border border-red-200 px-3 py-1.5 rounded-full"
                >
                    <Text className="text-xs font-semibold text-red-500">Supprimer</Text>
                </Pressable>
            </View>

            <View className="bg-white rounded-2xl px-4 py-4 mb-4">
                <View className="flex-row justify-between items-start">
                    <Text className="text-xl font-bold text-black">{meal.mealType}</Text>
                    <Text className="text-xl font-bold text-primary">
                        {Math.round(meal.totalCalories)} kcal
                    </Text>
                </View>
                <View className="flex-row justify-between items-center mt-2">
                    <Text className="text-xs text-gray-400">{formatDate(meal.createdAt)}</Text>
                    <Text className="text-xs text-gray-400">
                        {meal.itemsCount} aliment{meal.itemsCount > 1 ? 's' : ''}
                    </Text>
                </View>
            </View>

            <Text className="text-base font-bold text-black mb-3">Aliments</Text>

            <FlatList
                data={meal.products}
                keyExtractor={(item) => `${item.code}-${item.addedAt}`}
                renderItem={({ item }) => {
                    const name = getProductName(item);
                    const kcal = item.nutriments?.['energy-kcal_100g'];

                    return (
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

                            <View className="flex-1 ml-3">
                                <Text className="text-sm font-bold text-black" numberOfLines={1}>
                                    {name}
                                </Text>
                                <Text className="text-xs text-gray-400 mt-0.5" numberOfLines={1}>
                                    {item.brands || 'Marque inconnue'}
                                    {kcal ? ` · ${Math.round(kcal)} kcal/100g` : ''}
                                </Text>
                            </View>
                        </View>
                    );
                }}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 120 }}
            />
        </View>
    );
}
