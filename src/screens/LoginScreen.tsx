import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../services/AuthContext';
import { auth } from '../services/firebaseConfig';

export default function LoginScreen({ navigation }: any) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, logout, sendVerification } = useAuth();

    const handleLogin = async () => {
        try {
            await login(email, password);
            if (auth.currentUser && !auth.currentUser.emailVerified) {
                Alert.alert(
                    "Email Not Verified",
                    "Your email is not verified. Some features might be limited.",
                    [
                        { text: "Resend Email", onPress: () => sendVerification() },
                        { text: "Continue Anyway", style: "cancel" }
                    ]
                );
                // We allow them to proceed for now
            }
        } catch (error: any) {
            Alert.alert("Login Failed", error.message);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: 'white', justifyContent: 'center', padding: 24 }}>
            <Text className="text-3xl font-bold text-pink-600 mb-8 text-center">Dressup</Text>
            <Text className="text-gray-500 mb-8 text-center">Your personal wardrobe manager</Text>

            <TextInput
                className="bg-gray-100 p-4 rounded-xl mb-4"
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
            />
            <TextInput
                className="bg-gray-100 p-4 rounded-xl mb-4"
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />

            <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} className="mb-8 self-end">
                <Text className="text-pink-500 font-medium">Forgot Password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
                className="bg-pink-500 w-full py-4 rounded-xl items-center mb-4"
                onPress={handleLogin}
            >
                <Text className="text-white font-bold text-lg">Login</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                <Text className="text-gray-500 text-center">Don't have an account? Sign Up</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}
