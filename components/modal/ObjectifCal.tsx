import { Modal, Pressable, Text, TextInput, View } from "react-native";

type ObjectifCalProps = {
    isGoalModalOpen: boolean;
    setIsGoalModalOpen: (isOpen: boolean) => void;
    goalInput: string;
    setGoalInput: (value: string) => void;
    setGoal: (value: number) => void;
};

export default function ObjectifCal({
    isGoalModalOpen,
    setIsGoalModalOpen,
    goalInput,
    setGoalInput,
    setGoal,
}: ObjectifCalProps) {

    return (
        <Modal
            visible={isGoalModalOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setIsGoalModalOpen(false)}
        >
            <View className="flex-1 justify-center items-center bg-black/40 px-6">
                <View className="w-full max-w-sm bg-white rounded-2xl p-5">
                    <Text className="text-lg font-semibold text-black">Modifier l'objectif</Text>
                    <TextInput
                        value={goalInput}
                        onChangeText={setGoalInput}
                        keyboardType="number-pad"
                        className="mt-4 border border-gray-200 rounded-xl px-3 py-2 text-base text-black"
                        placeholder="2000"
                        placeholderTextColor="#9ca3af"
                    />
                    <View className="flex-row justify-end mt-5">
                        <Pressable
                            onPress={() => setIsGoalModalOpen(false)}
                            className="px-4 py-2 rounded-xl"
                        >
                            <Text className="text-gray-500 font-semibold">Annuler</Text>
                        </Pressable>
                        <Pressable
                            onPress={() => {
                                const parsed = Number(goalInput);
                                if (!Number.isNaN(parsed) && parsed > 0) {
                                    setGoal(parsed);
                                    setIsGoalModalOpen(false);
                                }
                            }}
                            className="ml-2 px-4 py-2 rounded-xl bg-primary"
                        >
                            <Text className="text-white font-semibold">Valider</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
