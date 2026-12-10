import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

// Sélection de la photo de profil (galerie ou appareil photo).
// L'image est recadrée en carré, réduite à 400 px puis convertie en texte base64
// ("data URI") : elle peut ainsi être envoyée à l'API REST dans le champ `avatar`
// du profil et affichée directement avec <Image source={{ uri }} />.

const AVATAR_SIZE = 400;
const JPEG_QUALITY = 0.7;

export class PhotoPermissionError extends Error {}

async function toAvatarDataUri(uri) {
  const context = ImageManipulator.manipulate(uri);
  context.resize({ width: AVATAR_SIZE });
  const image = await context.renderAsync();
  const result = await image.saveAsync({ compress: JPEG_QUALITY, format: SaveFormat.JPEG, base64: true });
  return `data:image/jpeg;base64,${result.base64}`;
}

/**
 * Ouvre l'appareil photo ('camera') ou la galerie ('library').
 * Renvoie la photo en data URI, ou null si l'utilisateur a annulé.
 */
export async function pickAvatar(source) {
  const options = {
    mediaTypes: ['images'],
    allowsEditing: true, // permet de recadrer la photo
    aspect: [1, 1], // format carré pour l'avatar
    quality: 1,
  };

  let result;
  if (source === 'camera') {
    // L'appareil photo nécessite une autorisation explicite.
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      throw new PhotoPermissionError(
        "L'accès à l'appareil photo a été refusé. Autorisez-le dans les réglages du téléphone.",
      );
    }
    result = await ImagePicker.launchCameraAsync(options);
  } else {
    // La galerie système ne demande pas d'autorisation pour choisir une photo.
    result = await ImagePicker.launchImageLibraryAsync(options);
  }

  if (result.canceled || !result.assets?.length) {
    return null;
  }
  return toAvatarDataUri(result.assets[0].uri);
}
