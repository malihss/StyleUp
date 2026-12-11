import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

// Choix de la photo d'un vêtement dans la galerie.
// Même principe que imageService.js (avatar) : l'image est réduite, compressée en JPEG puis
// convertie en data URI base64, envoyée à l'API dans le champ `image` de l'annonce.
// 720 px de large (format portrait) ≈ 50-90 Ko : assez net pour la fiche produit, léger pour la liste.

const PRODUCT_IMAGE_WIDTH = 720;
const JPEG_QUALITY = 0.65;

/** Ouvre la galerie. Renvoie la photo en data URI, ou null si l'utilisateur a annulé. */
export async function pickProductImage() {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true, // recadrage
    aspect: [4, 5], // format portrait des cartes produits
    quality: 1,
  });

  if (result.canceled || !result.assets?.length) {
    return null;
  }

  const context = ImageManipulator.manipulate(result.assets[0].uri);
  context.resize({ width: PRODUCT_IMAGE_WIDTH });
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ compress: JPEG_QUALITY, format: SaveFormat.JPEG, base64: true });
  return `data:image/jpeg;base64,${saved.base64}`;
}
