import { AntDesign, Entypo, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Pressable,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface Product {
    code: string;
    product_name: string;
    product_name_fr: string;
    product_name_en: string;
    brands: string;
    image_url: string;
    nutriscore_grade: string;
    addedAt?: number;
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

const STORAGE_KEY_PRODUCTS = '@produits';
const STORAGE_KEY_MEALS = '@repas';

const mealTypes = ['Petit déjeuner', 'Déjeuner', 'Dîner', 'Snack'];

const getProductName = (product: Product): string => {
    return (
        product.product_name?.trim() ||
        product.product_name_fr?.trim() ||
        product.product_name_en?.trim() ||
        'Produit sans nom'
    );
};

export default function AddScreen() {
    const { barcode } = useLocalSearchParams<{ barcode?: string }>();
    const [selectedMeal, setSelectedMeal] = useState<string | null>(null);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<Product[]>([]);
    const [addedProducts, setAddedProducts] = useState<AddedProduct[]>([]);
    const [loading, setLoading] = useState(false);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const lastBarcodeRef = useRef<string | null>(null);

    // Charger les produits ajoutés et le type de repas au démarrage
    useEffect(() => {
        loadStoredData();
    }, []);

    const loadStoredData = async () => {
        try {
            const stored = await AsyncStorage.getItem(STORAGE_KEY_PRODUCTS);
            if (stored) {
                const data = JSON.parse(stored);
                setAddedProducts(data.products || []);
                setSelectedMeal(data.mealType || null);
            }
        } catch (error) {
            console.error('Erreur chargement:', error);
        }
    };

    const saveToStorage = async (products: AddedProduct[], mealType: string | null) => {
        try {
            await AsyncStorage.setItem(
                STORAGE_KEY_PRODUCTS,
                JSON.stringify({ products, mealType })
            );
        } catch (error) {
            console.error('Erreur sauvegarde:', error);
        }
    };

    const fetchProductByBarcode = async (code: string) => {
        setLoading(true);
        try {
            const response = await fetch(
                `https://fr.openfoodfacts.org/api/v0/product/${encodeURIComponent(code)}.json?fields=code,product_name,product_name_fr,product_name_en,brands,image_url,nutriscore_grade,nutriments`,
                {
                    headers: {
                        'User-Agent': 'NutriTrack/1.0 (expo-student-app)',
                    },
                }
            );
            const data = await response.json();
            if (data.status !== 1 || !data.product) {
                Alert.alert('Produit introuvable', 'Aucun produit correspondant au code scanne.');
                return;
            }

            const product: Product = {
                code: data.product.code,
                product_name: data.product.product_name || '',
                product_name_fr: data.product.product_name_fr || '',
                product_name_en: data.product.product_name_en || '',
                brands: data.product.brands || '',
                image_url: data.product.image_url || '',
                nutriscore_grade: data.product.nutriscore_grade || '',
                nutriments: data.product.nutriments || {},
                addedAt: Date.now(),
            };

            await handleAdd(product);
        } catch (error) {
            console.error('Erreur recherche code-barres:', error);
            Alert.alert('Erreur', 'Impossible de recuperer le produit.');
        } finally {
            setLoading(false);
        }
    };

    const fetchProducts = async (text: string) => {
        setLoading(true);
        try {
            const response = await fetch(
                `https://fr.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(text)}&search_simple=1&action=process&json=1&page_size=10&fields=code,product_name,product_name_fr,product_name_en,brands,image_url,nutriscore_grade,nutriments`,
                {
                    headers: {
                        'User-Agent': 'NutriTrack/1.0 (expo-student-app)',
                    },
                }
            );
            const data = await response.json();
            const filtered = (data.products || []).filter(
                (p: Product) =>
                    p.product_name?.trim() ||
                    p.product_name_fr?.trim() ||
                    p.product_name_en?.trim()
            );
            setResults(filtered);
        } catch (error) {
            console.error('Erreur recherche:', error);
            setResults([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = useCallback((text: string) => {
        setQuery(text);
        if (debounceRef.current) clearTimeout(debounceRef.current);

        if (text.length < 3) {
            setResults([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        debounceRef.current = setTimeout(() => {
            fetchProducts(text);
        }, 600);
    }, []);

    const handleAdd = async (product: Product) => {
        const newProduct: AddedProduct = {
            ...product,
            addedAt: Date.now(),
        };

        const updatedProducts = [...addedProducts, newProduct];
        setAddedProducts(updatedProducts);
        await saveToStorage(updatedProducts, selectedMeal);

        // Reset la recherche pour afficher les produits ajoutés
        setQuery('');
        setResults([]);
    };

    const handleRemove = async (product: AddedProduct) => {
        const updatedProducts = addedProducts.filter(
            (item) => !(item.code === product.code && item.addedAt === product.addedAt)
        );
        setAddedProducts(updatedProducts);
        await saveToStorage(updatedProducts, selectedMeal);
    };

    const totalCalories = useMemo(() => {
        return addedProducts.reduce((sum, item) => {
            const kcal = item.nutriments?.['energy-kcal_100g'];
            return sum + (typeof kcal === 'number' ? kcal : 0);
        }, 0);
    }, [addedProducts]);

    const handleSaveMeal = async () => {
        if (!selectedMeal) {
            Alert.alert('Type de repas requis', 'Veuillez choisir un type de repas.');
            return;
        }
        if (addedProducts.length === 0) {
            Alert.alert('Aucun aliment', 'Ajoutez au moins un aliment.');
            return;
        }

        try {
            const storedMeals = await AsyncStorage.getItem(STORAGE_KEY_MEALS);
            const meals: Meal[] = storedMeals ? JSON.parse(storedMeals) : [];
            const newMeal: Meal = {
                id: `${Date.now()}`,
                mealType: selectedMeal,
                products: addedProducts,
                createdAt: Date.now(),
                totalCalories: Math.round(totalCalories),
                itemsCount: addedProducts.length,
            };
            const updatedMeals = [newMeal, ...meals];
            await AsyncStorage.setItem(STORAGE_KEY_MEALS, JSON.stringify(updatedMeals));

            setAddedProducts([]);
            setSelectedMeal(null);
            setQuery('');
            setResults([]);
            await saveToStorage([], null);
            Alert.alert('Repas sauvegarde', 'Votre repas a ete enregistre.');
            router.replace('/(home)');
        } catch (error) {
            console.error('Erreur sauvegarde repas:', error);
            Alert.alert('Erreur', 'Impossible de sauvegarder le repas.');
        }
    };

    useEffect(() => {
        const code = Array.isArray(barcode) ? barcode[0] : barcode;
        if (!code || code === lastBarcodeRef.current) return;
        lastBarcodeRef.current = code;
        fetchProductByBarcode(code);
    }, [barcode]);

    const renderProduct = (item: Product | AddedProduct, showAddButton: boolean) => {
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

                {showAddButton ? (
                    <TouchableOpacity
                        onPress={() => handleAdd(item)}
                        className="h-6 w-6 bg-primary rounded-full justify-center items-center ml-2"
                    >
                        <AntDesign name="plus" size={14} color="white" />
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        onPress={() => handleRemove(item as AddedProduct)}
                        className="h-6 w-6 bg-red-500 rounded-full justify-center items-center ml-2"
                    >
                        <Entypo name="cross" size={14} color="white" />
                    </TouchableOpacity>
                )}
            </View>);
    };

    return (
        <View className="flex-1 bg-background px-3">
            {/* Type de repas */}
            <View className="py-6">
                <Text className="text-base font-bold text-black">Type de repas</Text>
                <View className="flex-row mt-4 flex-wrap gap-2">
                    {mealTypes.map((meal) => (
                        <TouchableOpacity
                            key={meal}
                            onPress={async () => {
                                setSelectedMeal(meal);
                                await saveToStorage(addedProducts, meal);
                            }}
                        >
                            <Text
                                className={`text-sm font-medium rounded-4xl px-4 py-2 border-2 ${selectedMeal === meal
                                    ? 'bg-primary text-white border-primary'
                                    : 'bg-white text-gray-500 border-gray-300'
                                    }`}
                            >
                                {meal}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Recherche */}
            <View className="pb-4">
                <Text className="text-base font-bold text-black">Rechercher un aliment</Text>
                <View className="flex-row gap-x-2 mt-4">
                    <TextInput
                        className="border flex-1 border-gray-300 rounded-2xl px-4 pb-1 text-base bg-white text-gray-900"
                        placeholder="Ex: Pomme, Poulet, Riz..."
                        placeholderTextColor="#9CA3AF"
                        value={query}
                        onChangeText={handleSearch}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                    <Link href="/(home)/add/camera" asChild>
                        <TouchableOpacity className="bg-primary h-12 w-12 rounded-2xl items-center justify-center shadow-lg">
                            <Ionicons name="barcode-outline" size={24} color="white" />
                        </TouchableOpacity>
                    </Link>
                </View>
            </View>

            {/* Loading */}
            {loading && (
                <ActivityIndicator size="small" color="#6366f1" className="my-4" />
            )}

            {/* Aucun résultat */}
            {!loading && query.length >= 3 && results.length === 0 && (
                <Text className="text-center text-gray-400 mt-8">Aucun résultat trouvé</Text>
            )}

            {/* Produits ajoutés */}
            {query.length === 0 && addedProducts.length > 0 && (
                <View className="mb-4">
                    <Text className="text-base font-bold text-black mb-4">
                        Aliments ajoutés ({addedProducts.length})
                    </Text>
                </View>
            )}

            {/* Résultats */}
            <FlatList
                data={query.length > 0 ? results : addedProducts}
                keyExtractor={(item) =>
                    query.length > 0 ? item.code : `${item.code}-${item.addedAt}`
                }
                renderItem={({ item }) => renderProduct(item, query.length > 0)}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 100 }}
            />

            <Pressable
                onPress={handleSaveMeal}
                className="bg-primary text-white justify-center items-center rounded-2xl mb-2 py-4"
            >
                <Text className="text-center text-white font-bold text-base">
                    Valider le repas
                </Text>
            </Pressable>
        </View>
    );
}
