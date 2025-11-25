import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../services/AuthContext';

export default function AccountScreen() {
    const { user, logout } = useAuth();

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error: any) {
            Alert.alert("Error", error.message);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white p-6">
            <Text className="text-3xl font-bold text-gray-800 mb-8">Account</Text>

            <View className="bg-gray-50 p-4 rounded-xl mb-6">
                <Text className="text-gray-500 text-sm mb-1">Signed in as</Text>
                <Text className="text-gray-800 font-bold text-lg">{user?.email}</Text>
            </View>

            <View className="space-y-4">
                <TouchableOpacity className="bg-white border border-gray-200 p-4 rounded-xl flex-row justify-between items-center">
                    <Text className="text-gray-700 font-medium">Profile Info</Text>
                    <Text className="text-gray-400">></Text>
                </TouchableOpacity>

                <TouchableOpacity
                    className="bg-pink-50 p-4 rounded-xl flex-row justify-center items-center mt-8"
                    onPress={handleLogout}
                >
                    <Text className="text-pink-600 font-bold">Log Out</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}
