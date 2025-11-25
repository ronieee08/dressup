import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, Image, ActivityIndicator, Modal, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { useAuth } from '../services/AuthContext';

interface Dress {
    id: string;
    imageUrl: string;
    type: string;
    color: string;
    season: string;
}

export default function HomeScreen({ navigation }: any) {
    const { user, logout } = useAuth();
    const [dresses, setDresses] = useState<Dress[]>([]);
    const [loading, setLoading] = useState(true);

    // Filter State
    const [showFilter, setShowFilter] = useState(false);
    const [filterSeason, setFilterSeason] = useState<string | null>(null);
    const [filterType, setFilterType] = useState<string | null>(null);
    const [searchColor, setSearchColor] = useState('');

    useEffect(() => {
        if (!user) return;

        const q = query(
            collection(db, "dresses"),
            where("userId", "==", user.uid),
            orderBy("createdAt", "desc")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const dressList: Dress[] = [];
            snapshot.forEach((doc) => {
                dressList.push({ id: doc.id, ...doc.data() } as Dress);
            });
            setDresses(dressList);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    const filteredDresses = useMemo(() => {
        return dresses.filter(dress => {
            if (filterSeason && dress.season !== filterSeason) return false;
            if (filterType && dress.type !== filterType) return false;
            if (searchColor && !dress.color.includes(searchColor.toLowerCase())) return false;
            return true;
        });
    }, [dresses, filterSeason, filterType, searchColor]);

    const uniqueTypes = useMemo(() => [...new Set(dresses.map(d => d.type))], [dresses]);

    const renderItem = ({ item }: { item: Dress }) => (
        <TouchableOpacity
            className="flex-1 m-2 bg-white rounded-xl shadow-sm overflow-hidden"
            onPress={() => navigation.navigate('DressDetail', { dress: item })}
        >
            <Image source={{ uri: item.imageUrl }} className="w-full h-48 bg-gray-200" resizeMode="cover" />
            <View className="p-2">
                <Text className="font-bold text-gray-800 capitalize">{item.type}</Text>
                <Text className="text-xs text-gray-500 capitalize">{item.color} • {item.season}</Text>
            </View>
        </TouchableOpacity>
    );

    const FilterChip = ({ label, selected, onPress }: any) => (
        <TouchableOpacity
            onPress={onPress}
            className={`px-3 py-1 rounded-full mr-2 mb-2 ${selected ? 'bg-pink-500' : 'bg-gray-200'}`}
        >
            <Text className={`${selected ? 'text-white' : 'text-gray-700'} text-sm`}>{label}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView className="flex-1 bg-gray-50 p-4">
            <View className="flex-row justify-between items-center mb-4">
                <Text className="text-2xl font-bold text-gray-800">My Wardrobe</Text>
                <View className="flex-row gap-4">
                    <TouchableOpacity onPress={() => setShowFilter(true)}>
                        <Text className="text-pink-500 font-bold">Filter</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={logout}>
                        <Text className="text-gray-500">Logout</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Filter Modal */}
            <Modal visible={showFilter} animationType="slide" transparent>
                <View className="flex-1 bg-black/50 justify-end">
                    <View className="bg-white rounded-t-3xl p-6 h-2/3">
                        <View className="flex-row justify-between items-center mb-6">
                            <Text className="text-xl font-bold">Filter Wardrobe</Text>
                            <TouchableOpacity onPress={() => setShowFilter(false)}>
                                <Text className="text-gray-500">Close</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView>
                            <Text className="font-bold mb-2 text-gray-600">Season</Text>
                            <View className="flex-row flex-wrap mb-4">
                                <FilterChip label="All" selected={filterSeason === null} onPress={() => setFilterSeason(null)} />
                                {['winter', 'summer', 'all'].map(s => (
                                    <FilterChip key={s} label={s} selected={filterSeason === s} onPress={() => setFilterSeason(s)} />
                                ))}
                            </View>

                            <Text className="font-bold mb-2 text-gray-600">Type</Text>
                            <View className="flex-row flex-wrap mb-4">
                                <FilterChip label="All" selected={filterType === null} onPress={() => setFilterType(null)} />
                                {uniqueTypes.map(t => (
                                    <FilterChip key={t} label={t} selected={filterType === t} onPress={() => setFilterType(t)} />
                                ))}
                            </View>

                            <Text className="font-bold mb-2 text-gray-600">Color Search</Text>
                            <TextInput
                                className="bg-gray-100 p-3 rounded-lg mb-6"
                                placeholder="e.g. red, blue"
                                value={searchColor}
                                onChangeText={setSearchColor}
                            />
                        </ScrollView>

                        <TouchableOpacity
                            className="bg-pink-500 py-4 rounded-xl items-center mt-4"
                            onPress={() => setShowFilter(false)}
                        >
                            <Text className="text-white font-bold">Apply Filters ({filteredDresses.length})</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {loading ? (
                <View className="flex-1 justify-center items-center">
                    <ActivityIndicator size="large" color="#ec4899" />
                </View>
            ) : filteredDresses.length === 0 ? (
                <View className="flex-1 justify-center items-center">
                    <Text className="text-gray-400 mb-4">No dresses match your filter.</Text>
                    {dresses.length === 0 && (
                        <TouchableOpacity
                            className="bg-pink-500 px-6 py-3 rounded-full shadow-lg"
                            onPress={() => navigation.navigate('AddDress')}
                        >
                            <Text className="text-white font-bold">+ Add First Dress</Text>
                        </TouchableOpacity>
                    )}
                </View>
            ) : (
                <>
                    <FlatList
                        data={filteredDresses}
                        renderItem={renderItem}
                        keyExtractor={(item) => item.id}
                        numColumns={2}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 80 }}
                    />

                    <TouchableOpacity
                        className="absolute bottom-8 right-8 bg-pink-500 w-14 h-14 rounded-full justify-center items-center shadow-lg"
                        onPress={() => navigation.navigate('AddDress')}
                    >
                        <Text className="text-white text-3xl font-light pb-1">+</Text>
                    </TouchableOpacity>
                </>
            )}
        </SafeAreaView>
    );
}
