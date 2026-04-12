import * as ImagePicker from 'expo-image-picker';
import {
    getInfoAsync,
    makeDirectoryAsync,
    copyAsync,
    deleteAsync,
    documentDirectory,
} from 'expo-file-system/legacy';

const IMAGE_DIR = documentDirectory + 'library_images/';

export async function ensureImageDir() {
    const info = await getInfoAsync(IMAGE_DIR);
    if (!info.exists) await makeDirectoryAsync(IMAGE_DIR, { intermediates: true });
}

export async function pickAndSaveImage(): Promise<string | null> {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return null;

    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
    });

    if (result.canceled) return null;

    await ensureImageDir();
    const fileName = `img_${Date.now()}.jpg`;
    const dest = IMAGE_DIR + fileName;
    await copyAsync({ from: result.assets[0].uri, to: dest });
    return dest;
}

export async function deleteImage(uri: string) {
    try {
        await deleteAsync(uri, { idempotent: true });
    } catch { }
}