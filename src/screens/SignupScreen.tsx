import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView, ActivityIndicator, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../services/AuthContext';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../services/firebaseConfig';

export default function SignupScreen({ navigation }: any) {
    const { signup, sendVerification } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [street, setStreet] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('');
    const [zip, setZip] = useState('');
    const [loading, setLoading] = useState(false);
    const [showStateModal, setShowStateModal] = useState(false);

    const states = ["AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"];

    const handleSignup = async () => {
        if (!email || !password || !firstName || !lastName || !phoneNumber || !street || !city || !state || !zip) {
            Alert.alert("Error", "Please fill in all fields.");
            return;
        }

        setLoading(true);
        try {
            // 1. Create Auth User
            await signup(email, password);

            // 2. Send Verification Email
            await sendVerification();

            // 3. Save User Profile to Firestore
            if (auth.currentUser) {
                await setDoc(doc(db, "users", auth.currentUser.uid), {
                    firstName,
                    lastName,
                    email,
                    phoneNumber,
                    address: {
                        street,
                        city,
                        state,
                        zip
                    },
                    createdAt: serverTimestamp()
                });
            }

            Alert.alert(
                "Account Created",
                "Please check your email to verify your account before logging in.",
                [{ text: "OK", onPress: () => navigation.navigate('Login') }]
            );
        } catch (error: any) {
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <ScrollView className="p-6">
                <Text className="text-3xl font-bold text-pink-600 mb-8 text-center">Create Account</Text>

                <TextInput className="bg-gray-100 p-4 rounded-xl mb-4" placeholder="First Name" value={firstName} onChangeText={setFirstName} />
                <TextInput className="bg-gray-100 p-4 rounded-xl mb-4" placeholder="Last Name" value={lastName} onChangeText={setLastName} />
                <TextInput className="bg-gray-100 p-4 rounded-xl mb-4" placeholder="Phone Number" value={phoneNumber} onChangeText={setPhoneNumber} keyboardType="phone-pad" />

                <Text className="text-gray-600 font-bold mb-2 mt-2">Address</Text>
                <TextInput className="bg-gray-100 p-4 rounded-xl mb-4" placeholder="Street Address" value={street} onChangeText={setStreet} />
                <View className="flex-row gap-4 mb-4">
                    <TextInput className="bg-gray-100 p-4 rounded-xl flex-1" placeholder="City" value={city} onChangeText={setCity} />
                    <TouchableOpacity
                        className="bg-gray-100 p-4 rounded-xl w-24 justify-center"
                        onPress={() => setShowStateModal(true)}
                    >
                        <Text className={state ? "text-black" : "text-gray-400"}>{state || "State"}</Text>
                    </TouchableOpacity>
                </View>
                <TextInput className="bg-gray-100 p-4 rounded-xl mb-4" placeholder="Zip Code" value={zip} onChangeText={setZip} keyboardType="numeric" />

                <Text className="text-gray-600 font-bold mb-2 mt-2">Login Info</Text>
                <TextInput className="bg-gray-100 p-4 rounded-xl mb-4" placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
                <TextInput className="bg-gray-100 p-4 rounded-xl mb-8" placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />

                <TouchableOpacity
                    className="bg-pink-500 py-4 rounded-xl items-center mb-4"
                    onPress={handleSignup}
                    disabled={loading}
                >
                    {loading ? <ActivityIndicator color="white" /> : <Text className="text-white font-bold text-lg">Sign Up</Text>}
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate('Login')} className="mb-12">
                    <Text className="text-gray-500 text-center">Already have an account? <Text className="text-pink-500 font-bold">Log In</Text></Text>
                </TouchableOpacity>

                {/* State Selection Modal */}
                <Modal visible={showStateModal} animationType="slide" transparent={true}>
                    <View className="flex-1 justify-end bg-black/50">
                        <View className="bg-white rounded-t-3xl p-4 h-2/3">
                            <View className="flex-row justify-between items-center mb-4 border-b border-gray-100 pb-4">
                                <Text className="text-xl font-bold">Select State</Text>
                                <TouchableOpacity onPress={() => setShowStateModal(false)}>
                                    <Text className="text-pink-500 font-bold">Close</Text>
                                </TouchableOpacity>
                            </View>
                            <ScrollView>
                                {states.map(s => (
                                    <TouchableOpacity
                                        key={s}
                                        className="p-4 border-b border-gray-50"
                                        onPress={() => { setState(s); setShowStateModal(false); }}
                                    >
                                        <Text className="text-lg text-center">{s}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </View>
                </Modal>
            </ScrollView>
        </SafeAreaView>
    );
}
