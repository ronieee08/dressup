import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, storage } from '../services/firebaseConfig';
import { useAuth } from '../services/AuthContext';

export default function AddDressScreen({ navigation }: any) {
    const { user } = useAuth();
    const [image, setImage] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);

    // Metadata state
    const [color, setColor] = useState('');
    const [type, setType] = useState('');
    const [location, setLocation] = useState('');
    const [season, setSeason] = useState<'winter' | 'summer' | 'all'>('all');
    const [fit, setFit] = useState<'loose' | 'tight' | 'regular'>('regular');

    const pickImage = async (useCamera: boolean) => {
        let result;
        if (useCamera) {
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (permission.granted === false) {
                Alert.alert("Permission Required", "Camera access is needed to take photos.");
                return;
            }
            result = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [3, 4],
                quality: 0.8,
            });
        } else {
            result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [3, 4],
                quality: 0.8,
            });
        }

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const uploadImage = async (uri: string): Promise<string> => {
        return new Promise(async (resolve, reject) => {
            try {
                const response = await fetch(uri);
                const blob = await response.blob();
                const filename = `dresses/${user?.uid}/${Date.now()}.jpg`;
                const storageRef = ref(storage, filename);

                const uploadTask = uploadBytesResumable(storageRef, blob);

                uploadTask.on('state_changed',
                    (snapshot) => {
                        const progressValue = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                        setProgress(progressValue);
                    },
                    (error) => {
                        reject(error);
                    },
                    async () => {
                        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                        resolve(downloadURL);
                    }
                );
            } catch (error) {
                reject(error);
            }
        });
    };

    const handleSave = async () => {
        if (!image || !color || !type) {
            Alert.alert("Missing Info", "Please add a photo, color, and type.");
            return;
        }

        setUploading(true);
        setProgress(0);
        try {
            const imageUrl = await uploadImage(image);

            await addDoc(collection(db, "dresses"), {
                userId: user?.uid,
                imageUrl,
                color: color.toLowerCase(),
                type: type.toLowerCase(),
                season,
                fit,
                location,
                isFavorite: false,
                createdAt: serverTimestamp(),
                wearHistory: []
            });

            // Navigate home immediately to show the new dress
            navigation.navigate('Home');
        } catch (error: any) {
            Alert.alert("Error", error.message);
        } finally {
            setUploading(false);
            setProgress(0);
        }
    };

    const SelectionChip = ({ label, selected, onPress }: any) => (
        <TouchableOpacity
            onPress={onPress}
            className={`px-4 py-2 rounded-full mr-2 mb-2 ${selected ? 'bg-pink-500' : 'bg-gray-200'}`}
        >
            <Text className={`${selected ? 'text-white' : 'text-gray-700'} font-medium`}>{label}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView className="flex-1 bg-white">
            <ScrollView className="p-4">
                <Text className="text-2xl font-bold text-gray-800 mb-6">Add New Dress</Text>

                {/* Image Picker */}
                <View className="items-center mb-8">
                    {image ? (
                        <Image source={{ uri: image }} className="w-48 h-64 rounded-xl mb-4" />
                    ) : (
                        <View className="w-48 h-64 bg-gray-100 rounded-xl mb-4 justify-center items-center border-2 border-dashed border-gray-300">
                            <Text className="text-gray-400">No Image</Text>
                        </View>
                    )}
                    <View className="flex-row gap-4">
                        <TouchableOpacity onPress={() => pickImage(true)} className="bg-gray-800 px-4 py-2 rounded-lg">
                            <Text className="text-white">Take Photo</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => pickImage(false)} className="bg-gray-800 px-4 py-2 rounded-lg">
                            <Text className="text-white">Gallery</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Form */}
                <View className="space-y-4">
                    <View>
                        <Text className="text-gray-600 mb-1 font-medium">Type (e.g., Shirt, Dress)</Text>
                        <TextInput
                            className="bg-gray-50 p-3 rounded-lg border border-gray-200"
                            value={type}
                            onChangeText={setType}
                            placeholder="Enter type"
                        />
                    </View>

                    <View>
                        <Text className="text-gray-600 mb-1 font-medium">Color</Text>
                        <TextInput
                            className="bg-gray-50 p-3 rounded-lg border border-gray-200"
                            value={color}
                            onChangeText={setColor}
                            placeholder="Enter color"
                        />
                    </View>

                    <View>
                        <Text className="text-gray-600 mb-2 font-medium">Season</Text>
                        <View className="flex-row flex-wrap">
                            {['winter', 'summer', 'all'].map((s) => (
                                <SelectionChip
                                    key={s}
                                    label={s.charAt(0).toUpperCase() + s.slice(1)}
                                    selected={season === s}
                                    onPress={() => setSeason(s as any)}
                                />
                            ))}
                        </View>
                    </View>

                    <View>
                        <Text className="text-gray-600 mb-2 font-medium">Fit</Text>
                        <View className="flex-row flex-wrap">
                            {['loose', 'tight', 'regular'].map((f) => (
                                <SelectionChip
                                    key={f}
                                    label={f.charAt(0).toUpperCase() + f.slice(1)}
                                    selected={fit === f}
                                    onPress={() => setFit(f as any)}
                                />
                            ))}
                        </View>
                    </View>

                    <View>
                        <Text className="text-gray-600 mb-1 font-medium">Location (Optional)</Text>
                        <TextInput
                            className="bg-gray-50 p-3 rounded-lg border border-gray-200"
                            value={location}
                            onChangeText={setLocation}
                            placeholder="Where is it kept?"
                        />
                    </View>
                </View>

                {uploading && (
                    <View className="mt-8 mb-4">
                        <Text className="text-center text-gray-600 mb-2">Uploading... {Math.round(progress)}%</Text>
                        <View className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                            <View
                                className="h-full bg-pink-500"
                                style={{ width: `${progress}%` }}
                            />
                        </View>
                    </View>
                )}

                <TouchableOpacity
                    className={`mt-4 bg-pink-500 py-4 rounded-xl items-center mb-12 ${uploading ? 'opacity-50' : ''}`}
                    onPress={handleSave}
                    disabled={uploading}
                >
                    {uploading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white font-bold text-lg">Save to Wardrobe</Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}
