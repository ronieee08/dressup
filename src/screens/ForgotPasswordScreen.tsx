import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../services/AuthContext';

export default function ForgotPasswordScreen({ navigation }: any) {
    const { resetPassword } = useAuth();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleReset = async () => {
        if (!email) {
            Alert.alert("Error", "Please enter your email address.");
            return;
        }

        setLoading(true);
        try {
            await resetPassword(email);
            Alert.alert("Success", "Password reset email sent! Check your inbox.");
            navigation.goBack();
        } catch (error: any) {
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white p-6 justify-center">
            <Text className="text-3xl font-bold text-pink-600 mb-4 text-center">Reset Password</Text>
            <Text className="text-gray-500 mb-8 text-center">
                Enter your email address and we'll send you a link to reset your password.
            </Text>

            <TextInput
                className="bg-gray-100 p-4 rounded-xl mb-6"
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
            />

            <TouchableOpacity
                className="bg-pink-500 py-4 rounded-xl items-center mb-4"
                onPress={handleReset}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="white" />
                ) : (
                    <Text className="text-white font-bold text-lg">Send Reset Link</Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text className="text-gray-500 text-center font-medium">Back to Login</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}
