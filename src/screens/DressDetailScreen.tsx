import React, { useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, Modal, TextInput, Alert, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';

export default function DressDetailScreen({ route, navigation }: any) {
    const { dress } = route.params;
    const [showLogModal, setShowLogModal] = useState(false);
    const [logLocation, setLogLocation] = useState('');
    const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);

    const handleLogUsage = async () => {
        if (!logLocation) {
            Alert.alert("Error", "Please enter a location");
            return;
        }

        try {
            const dressRef = doc(db, "dresses", dress.id);
            await updateDoc(dressRef, {
                wearHistory: arrayUnion({
                    date: logDate,
                    location: logLocation,
                    timestamp: Date.now()
                })
            });
            Alert.alert("Success", "Usage logged!");
            setShowLogModal(false);
            setLogLocation('');
            navigation.goBack(); // Simple refresh by going back
        } catch (error: any) {
            Alert.alert("Error", error.message);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <ScrollView>
                <Image source={{ uri: dress.imageUrl }} className="w-full h-96 bg-gray-200" resizeMode="cover" />

                <View className="p-6">
                    <View className="flex-row justify-between items-start mb-4">
                        <View>
                            <Text className="text-3xl font-bold text-gray-800 capitalize">{dress.type}</Text>
                            <Text className="text-gray-500 capitalize">{dress.color} • {dress.season}</Text>
                        </View>
                        <View className="bg-gray-100 px-3 py-1 rounded-full">
                            <Text className="text-gray-600 capitalize">{dress.fit}</Text>
                        </View>
                    </View>

                    <View className="bg-gray-50 p-4 rounded-xl mb-6">
                        <Text className="text-gray-500 text-xs uppercase mb-1">Location</Text>
                        <Text className="text-gray-800 font-medium">{dress.location || "Not specified"}</Text>
                    </View>

                    <TouchableOpacity
                        className="bg-pink-500 py-4 rounded-xl items-center mb-8"
                        onPress={() => setShowLogModal(true)}
                    >
                        <Text className="text-white font-bold text-lg">Log Usage (I wore this!)</Text>
                    </TouchableOpacity>

                    <Text className="text-xl font-bold text-gray-800 mb-4">Wear History</Text>
                    {dress.wearHistory && dress.wearHistory.length > 0 ? (
                        dress.wearHistory.map((log: any, index: number) => (
                            <View key={index} className="flex-row border-l-2 border-pink-200 pl-4 mb-4">
                                <View>
                                    <Text className="font-bold text-gray-700">{log.date}</Text>
                                    <Text className="text-gray-500">at {log.location}</Text>
                                </View>
                            </View>
                        ))
                    ) : (
                        <Text className="text-gray-400 italic">No history yet.</Text>
                    )}
                </View>
            </ScrollView>

            {/* Log Usage Modal */}
            <Modal visible={showLogModal} animationType="slide" transparent>
                <View className="flex-1 bg-black/50 justify-center p-6">
                    <View className="bg-white rounded-2xl p-6">
                        <Text className="text-xl font-bold mb-4">Where did you wear it?</Text>

                        <TextInput
                            className="bg-gray-100 p-4 rounded-xl mb-4"
                            placeholder="Location (e.g. Office, Party)"
                            value={logLocation}
                            onChangeText={setLogLocation}
                        />

                        <TextInput
                            className="bg-gray-100 p-4 rounded-xl mb-6"
                            placeholder="Date (YYYY-MM-DD)"
                            value={logDate}
                            onChangeText={setLogDate}
                        />

                        <View className="flex-row gap-4">
                            <TouchableOpacity
                                className="flex-1 bg-gray-200 py-3 rounded-xl items-center"
                                onPress={() => setShowLogModal(false)}
                            >
                                <Text className="font-bold text-gray-700">Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className="flex-1 bg-pink-500 py-3 rounded-xl items-center"
                                onPress={handleLogUsage}
                            >
                                <Text className="font-bold text-white">Save</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
