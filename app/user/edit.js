// axios
import axios from "axios";

// expo-image-picker
import * as ImagePicker from "expo-image-picker";

// async-storage
import AsyncStorage from "@react-native-async-storage/async-storage";

// expo-image
import { Image } from "expo-image";

// expo-router
import { router } from "expo-router";

// react
import { useEffect, useState } from "react";

// react-native-safe-area-context
import { SafeAreaProvider } from "react-native-safe-area-context";

// react-native
import { View, StyleSheet, Text, TextInput, TouchableOpacity, Alert } from "react-native";

// MaterialIcons
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

// fetchFromAsyncStorage
import fetchFromAsyncStorage from "../../components/fetchFromAsyncStorage";

const FormData = global.FormData;

const UserEdit = () => {
    const [storageData, setStorageData] = useState({ accessToken: null, id: null, nama: null, nip: null, mata_pelajaran: null, sekolah: null, foto_profil: null, created_at: null, updated_at: null });
    const { accessToken, id, nama, nip, mata_pelajaran, sekolah, foto_profil, created_at, updated_at } = storageData;

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [namaValue, setNamaValue] = useState("");
    const [nipValue, setNipValue] = useState("");
    const [mataPelajaranValue, setMataPelajaranValue] = useState("");
    const [sekolahValue, setSekolahValue] = useState("");

    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            const fetchedData = await fetchFromAsyncStorage();
            setStorageData(fetchedData);

            setImagePreview(`${process.env.EXPO_PUBLIC_API_URL}/storage/profile-picture/${fetchedData.foto_profil || "User_Profile.png"}`);
            setNamaValue(fetchedData.nama);
            setNipValue(fetchedData.nip);
            setMataPelajaranValue(fetchedData.mata_pelajaran);
            setSekolahValue(fetchedData.sekolah);
        };

        fetchData();
    }, []);

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });

        if (!result.canceled) {
            setImageFile(result.assets[0]);
            setImagePreview(result.assets[0].uri);
        }
    };

    const handleSubmit = async () => {
        const allowedImage = ["image/jpeg", "image/jpg", "image/png"];
        const regexNama = /^[a-zA-Z .]+$/;
        const regexNip = /^\d{18}$/;
        const regexMataPelajaran = /^[a-zA-Z .]+$/;

        if (imageFile && !allowedImage.includes(imageFile?.type)) {
            return Alert.alert("Opss!", "Foto Profil hanya boleh berupa gambar dengan ekstensi .jpeg, .jpg, atau .png");
        } else if (namaValue && !regexNama.test(namaValue)) {
            return Alert.alert("Oops!", "Nama hanya boleh menggunakan huruf besar, huruf kecil, titik, dan spasi");
        } else if (nipValue && !regexNip.test(nipValue)) {
            return Alert.alert("Opss!", "NIP hanya boleh berisi angka dan harus terdiri dari 18 digit");
        } else if (mataPelajaranValue && !regexMataPelajaran.test(mataPelajaranValue)) {
            return Alert.alert("Opss!", "Mata Pelajaran hanya boleh menggunakan huruf besar, huruf kecil, titik, dan spasi");
        }

        setIsLoading(true);

        const formData = new FormData();
        if (imageFile) formData.append("foto_profil", { uri: imageFile.uri, name: imageFile.fileName, type: imageFile.mimeType });
        if (namaValue) formData.append("nama", namaValue);
        if (nipValue) formData.append("nip", nipValue);
        if (mataPelajaranValue) formData.append("mata_pelajaran", mataPelajaranValue);
        if (sekolahValue) formData.append("sekolah", sekolahValue);

        axios.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
        axios.defaults.headers.common["Content-Type"] = "multipart/form-data";
        axios.defaults.headers.common["Accept"] = "application/json";
        await axios.post(`${process.env.EXPO_PUBLIC_API_URL}/api/user/update/${nip}`, formData).then((res) => {
            setIsLoading(false);

            AsyncStorage.setItem("id", res.data.user.id.toString());
            AsyncStorage.setItem("nama", res.data.user.nama);
            AsyncStorage.setItem("nip", res.data.user.nip);
            AsyncStorage.setItem("mata_pelajaran", res.data.user.mata_pelajaran);
            AsyncStorage.setItem("sekolah", res.data.user.sekolah);
            AsyncStorage.setItem("foto_profil", res.data.user.foto_profil);
            AsyncStorage.setItem("created_at", res.data.user.created_at);
            AsyncStorage.setItem("updated_at", res.data.user.updated_at);

            Alert.alert("Success!", res.data.message, [{ text: "Oke", onPress: () => router.replace("/(tabs)/dashboard") }]);
        }).catch((err) => {
            setIsLoading(false);
            
            if (err.status === 422) {
                return Alert.alert("Oops!", err.response.data.errors.foto_profil[0] || err.response.data.errors.nama[0] || err.response.data.errors.nip[0] || err.response.data.errors.mata_pelajaran[0] || err.response.data.errors.sekolah[0]);
            } else if (err.status === 404) {
                return Alert.alert("Oops!", err.response.data.message);
            } else {
                return Alert.alert("Sorry!", "Internal Server Error. Please contact the development team!");
            }
        });
        return 1;
    };

    return (
        <SafeAreaProvider>
            <View style={styles.container}>
                <View style={styles.image_container}>
                    <Image source={imagePreview} style={styles.user_image} />
                    <TouchableOpacity style={styles.button_image} onPress={pickImage}>
                        <MaterialIcons name="photo-camera" style={styles.btn_img_icon} size={20} />
                    </TouchableOpacity>
                </View>
                <View style={styles.form_group}>
                    <MaterialIcons name="person" style={styles.icon} size={20} color="#000" />
                    <TextInput style={styles.input_group} placeholder="Nama" inputMode="text" autoCapitalize="none" onChangeText={(text) => setNamaValue(text)} defaultValue={namaValue} />
                </View>
                <View style={styles.form_group}>
                    <MaterialIcons name="text-snippet" style={styles.icon} size={20} />
                    <TextInput style={styles.input_group} placeholder="NIP" inputMode="numeric" autoCapitalize="none" onChangeText={(text) => setNipValue(text)} defaultValue={nipValue} editable={false} />
                </View>
                <View style={styles.form_group}>
                    <MaterialIcons name="subject" style={styles.icon} size={20} color="#000" />
                    <TextInput style={styles.input_group} placeholder="Mata Pelajaran" inputMode="text" autoCapitalize="none" onChangeText={(text) => setMataPelajaranValue(text)} defaultValue={mataPelajaranValue} />
                </View>
                <View style={styles.form_group}>
                    <MaterialIcons name="school" style={styles.icon} size={20} color="#000" />
                    <TextInput style={styles.input_group} placeholder="Sekolah" inputMode="text" autoCapitalize="none" onChangeText={(text) => setSekolahValue(text)} defaultValue={sekolahValue} />
                </View>
                <TouchableOpacity style={styles.button_group} disabled={isLoading} onPress={handleSubmit}>
                    <Text style={styles.button_text}>{isLoading ? "..." : "Simpan"}</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        paddingVertical: 20,
        paddingHorizontal: 20,
    },
    image_container: {
        marginBottom: 20,
    },
    user_image: {
        width: 150,
        height: 150,
        borderWidth: 5,
        borderColor: "#2099FF",
        borderRadius: 100,
    },
    input_group: {
        backgroundColor: "#EAEAEA",
        padding: 5,
        width: "85%",
    },
    form_group: {
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
        backgroundColor: "#EAEAEA",
        padding: 5,
        borderRadius: 10,
        marginTop: 10,
        marginBottom: 10,
    },
    icon: {
        padding: 5,
        paddingLeft: 10,
        paddingRight: 10,
    },
    button_image: {
        backgroundColor: "#2099FF",
        paddingVertical: 7.5,
        paddingHorizontal: 2.5,
        borderRadius: 100,
        position: "absolute",
        bottom: 0,
        right: 0,
    },
    btn_img_icon: {
        color: "#FFF",
        padding: 5,
        paddingLeft: 10,
        paddingRight: 10,
    },
    button_group: {
        width: "100%",
        padding: 12,
        backgroundColor: "#2099FF",
        borderRadius: 10,
        marginTop: 10,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    button_text: {
        fontWeight: "700",
        fontSize: 15,
        textAlign: "center",
        color: "#FFF",
    },
});

export default UserEdit;