import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { useAuth } from '../services/AuthContext';

export default function MyDressesScreen({ navigation }: any) {
    const { user } = useAuth();
    const [dresses, setDresses] = useState<any[]>([]);

    useEffect(() => {
        if (!user) return;
        const q = query(collection(db, "dresses"), where("userId", "==", user.uid));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const list: any[] = [];
            snapshot.forEach((doc) => list.push({ id: doc.id, ...doc.data() }));
            setDresses(list);
        });
        return () => unsubscribe();
    }, [user]);

    // Group by type
    const grouped = dresses.reduce((acc, dress) => {
        const type = dress.type || 'Other';
        if (!acc[type]) acc[type] = [];
        acc[type].push(dress);
        return acc;
    }, {} as Record<string, any[]>);

    return (
        <SafeAreaView className="flex-1 bg-white p-4">
            <Text className="text-2xl font-bold text-gray-800 mb-4">My Dresses</Text>
            <FlatList
                data={Object.keys(grouped)}
                keyExtractor={(item) => item}
                renderItem={({ item: type }) => (
                    <View className="mb-6">
                        <Text className="text-lg font-bold text-gray-700 mb-2 capitalize">{type} ({grouped[type].length})</Text>
                        <FlatList
                            data={grouped[type]}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            keyExtractor={(d) => d.id}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    className="mr-3"
                                    onPress={() => navigation.navigate('DressDetail', { dress: item })}
                                >
                                    <Image source={{ uri: item.imageUrl }} className="w-24 h-32 rounded-lg bg-gray-200" />
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                )}
            />
        </SafeAreaView>
    );
}
