// async-storage
import AsyncStorage from "@react-native-async-storage/async-storage";

const fetchFromAsyncStorage = async () => {
    const fetchAccessToken = await AsyncStorage.getItem("accessToken");
    const fetchId = await AsyncStorage.getItem("id");
    const fetchNama = await AsyncStorage.getItem("nama");
    const fetchNip = await AsyncStorage.getItem("nip");
    const fetchMataPelajaran = await AsyncStorage.getItem("mata_pelajaran");
    const fetchSekolah = await AsyncStorage.getItem("sekolah");
    const fetchFotoProfil = await AsyncStorage.getItem("foto_profil");
    const fetchCreated_at = await AsyncStorage.getItem("created_at");
    const fetchUpdated_at = await AsyncStorage.getItem("updated_at");

    return {
        accessToken: fetchAccessToken,
        id: fetchId,
        nama: fetchNama,
        nip: fetchNip,
        mata_pelajaran: fetchMataPelajaran,
        sekolah: fetchSekolah,
        foto_profil: fetchFotoProfil,
        created_at: fetchCreated_at,
        updated_at: fetchUpdated_at,
    };
};

export default fetchFromAsyncStorage;
