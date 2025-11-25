import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function FilterScreen() {
    return (
        <SafeAreaView className="flex-1 bg-white justify-center items-center p-6">
            <Text className="text-2xl font-bold text-gray-800 mb-4">Filters</Text>
            <Text className="text-gray-500 text-center mb-8">
                Advanced filtering options will appear here.
                For now, use the filters on the Home screen!
            </Text>
        </SafeAreaView>
    );
}
