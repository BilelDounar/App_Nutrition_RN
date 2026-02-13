// app/(home)/camera.tsx

import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { BarcodeScanningResult, CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

export default function CameraScreen() {
    const [facing, setFacing] = useState<CameraType>('back');
    const [flash, setFlash] = useState(false);
    const [scanned, setScanned] = useState(false);
    const [permission, requestPermission] = useCameraPermissions();
    const cameraRef = useRef<CameraView>(null);

    if (!permission) {
        return (
            <View className="flex-1 justify-center items-center bg-black">
                <Text className="text-white">Chargement...</Text>
            </View>
        );
    }

    if (!permission.granted) {
        return (
            <View className="flex-1 justify-center items-center bg-black px-6">
                <Text className="text-white text-center text-lg mb-4">
                    Nous avons besoin de votre permission pour utiliser la caméra
                </Text>
                <TouchableOpacity
                    onPress={requestPermission}
                    className="bg-primary px-6 py-3 rounded-full"
                >
                    <Text className="text-white font-bold text-base">
                        Autoriser la caméra
                    </Text>
                </TouchableOpacity>
            </View>
        );
    }

    const takePicture = async () => {
        if (cameraRef.current) {
            const photo = await cameraRef.current.takePictureAsync({
                quality: 0.8,
                base64: false,
            });
            console.log('Photo prise :', photo?.uri);
        }
    };

    const toggleCameraFacing = () => {
        setFacing((current) => (current === 'back' ? 'front' : 'back'));
    };

    const toggleFlash = () => {
        setFlash((current) => !current);
    };

    const handleBarcodeScanned = (result: BarcodeScanningResult) => {
        if (scanned) return;
        setScanned(true);

        const { data } = result;
        router.push({ pathname: '/(home)/add', params: { barcode: data } });
    };

    return (
        <View className="flex-1 bg-black">
            <CameraView
                ref={cameraRef}
                style={{ flex: 1 }}
                facing={facing}
                flash={flash ? 'on' : 'off'}
                barcodeScannerSettings={{
                    barcodeTypes: [
                        'ean13',
                        'ean8',
                        'upc_a',
                        'upc_e',
                        'code128',
                        'code39',
                        'code93',
                        'qr',
                    ],
                }}
                onBarcodeScanned={handleBarcodeScanned}
            >
                <View className="flex-row justify-between items-center px-4 pt-14">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="h-10 w-10 bg-black/50 rounded-full justify-center items-center"
                    >
                        <AntDesign name="close" size={22} color="white" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={toggleFlash}
                        className="h-10 w-10 bg-black/50 rounded-full justify-center items-center"
                    >
                        <Ionicons
                            name={flash ? 'flash' : 'flash-off'}
                            size={22}
                            color="white"
                        />
                    </TouchableOpacity>
                </View>

                <View className="flex-1 justify-center items-center">
                    <View className="h-52 w-52 border-2 border-white/60 rounded-2xl" />
                    <Text className="text-white/70 mt-4 text-sm">
                        Placez le code-barres dans le cadre
                    </Text>
                </View>

                <View className="absolute bottom-0 left-0 right-0 pb-10 pt-6 bg-black/40">
                    <View className="flex-row justify-around items-center">
                        <TouchableOpacity
                            onPress={toggleCameraFacing}
                            className="h-12 w-12 bg-white/20 rounded-full justify-center items-center"
                        >
                            <MaterialIcons name="flip-camera-ios" size={24} color="white" />
                        </TouchableOpacity>
                    </View>
                </View>
            </CameraView>
        </View>
    );
}
