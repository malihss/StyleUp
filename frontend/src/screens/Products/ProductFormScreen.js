import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import AppButton from '../../components/AppButton';
import AppInput from '../../components/AppInput';
import ChipSelect from '../../components/ChipSelect';
import FormError from '../../components/FormError';
import { useAuth } from '../../context/AuthContext';
import { pickProductImage } from '../../services/productImageService';
import { createProduct, getProduct, updateProduct } from '../../services/productService';
import { colors, fonts, radius, spacing } from '../../theme/theme';
import { notify } from '../../utils/confirm';
import { parsePrice } from '../../utils/productFilters';
import { CATEGORY_NAMES, COLOR_NAMES, CONDITIONS, SIZES, colorHex } from '../../utils/productOptions';
import { DESCRIPTION_MAX, TITLE_MAX, validateProduct } from '../../utils/productValidation';
import { hasErrors } from '../../utils/validation';

const EMPTY_FORM = {
  title: '',
  description: '',
  price: '',
  category: '',
  size: '',
  color: '',
  condition: '',
  image: '',
};

// Publication (sans paramètre) ou modification (route.params.productId) d'une annonce.
// Une annonce qui n'appartient pas à l'utilisateur connecté ne peut pas être modifiée ici
// (et le serveur la refuse aussi : règle /640 dans backend/routes.json).
export default function ProductFormScreen({ navigation, route }) {
  const productId = route.params?.productId;
  const isEdit = productId !== undefined;
  const { user } = useAuth();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [forbidden, setForbidden] = useState('');
  const [saving, setSaving] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: isEdit ? "Modifier l'annonce" : 'Nouvelle annonce' });
  }, [navigation, isEdit]);

  // Mode modification : chargement de l'annonce et contrôle du propriétaire.
  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    (async () => {
      try {
        const product = await getProduct(productId);
        if (cancelled) return;
        if (product.userId !== user.id) {
          setForbidden('Vous ne pouvez modifier que vos propres annonces.');
        } else {
          setForm({
            title: product.title ?? '',
            description: product.description ?? '',
            price: String(product.price ?? '').replace('.', ','),
            category: product.category ?? '',
            size: product.size ?? '',
            color: product.color ?? '',
            condition: product.condition ?? '',
            image: product.image ?? '',
          });
        }
      } catch (error) {
        if (!cancelled) setForbidden(error.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isEdit, productId, user.id]);

  const setField = (field) => (value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const onPickPhoto = async () => {
    setApiError('');
    setPhotoLoading(true);
    try {
      const image = await pickProductImage();
      if (image) setField('image')(image);
    } catch (error) {
      setApiError(error.message || 'Impossible de charger la photo. Réessayez.');
    } finally {
      setPhotoLoading(false);
    }
  };

  const onSubmit = async () => {
    const formErrors = validateProduct(form);
    setErrors(formErrors);
    setApiError('');
    if (hasErrors(formErrors)) return;

    const fields = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: parsePrice(form.price),
      category: form.category,
      size: form.size,
      color: form.color,
      condition: form.condition,
      image: form.image,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await updateProduct(productId, fields);
        notify('Annonce modifiée', 'Vos modifications ont bien été enregistrées.');
        navigation.goBack();
      } else {
        const created = await createProduct(fields, user);
        notify('Annonce publiée', 'Votre vêtement est maintenant visible dans le catalogue.');
        // replace : le retour depuis la fiche ramène à l'écran précédent, pas au formulaire.
        navigation.replace('ProductDetails', { productId: created.id });
      }
    } catch (error) {
      setApiError(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <ActivityIndicator style={styles.center} size="large" color={colors.primary} />;
  }

  if (forbidden) {
    return (
      <View style={[styles.center, styles.centerPadding]}>
        <FormError message={forbidden} />
        <AppButton title="Retour" variant="outline" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FormError message={apiError} />

        <Text style={styles.label}>Photo</Text>
        <Pressable
          onPress={onPickPhoto}
          disabled={photoLoading}
          style={[styles.photo, errors.image && styles.photoError]}
          accessibilityRole="button"
          accessibilityLabel={form.image ? 'Changer la photo' : 'Ajouter une photo depuis la galerie'}
        >
          {form.image ? (
            <Image source={{ uri: form.image }} style={styles.photoImage} resizeMode="cover" />
          ) : (
            <View style={styles.photoEmpty}>
              <Ionicons name="image-outline" size={34} color={colors.primary} />
              <Text style={styles.photoHint}>Choisir une photo dans la galerie</Text>
            </View>
          )}
          {photoLoading ? (
            <View style={styles.photoLoading}>
              <ActivityIndicator color={colors.white} />
            </View>
          ) : null}
        </Pressable>
        {form.image ? (
          <Pressable onPress={onPickPhoto} disabled={photoLoading} hitSlop={8}>
            <Text style={styles.photoLink}>Changer la photo</Text>
          </Pressable>
        ) : null}
        {errors.image ? <Text style={styles.error}>{errors.image}</Text> : null}

        <AppInput
          style={styles.firstField}
          label="Titre"
          icon="pricetag-outline"
          placeholder="Ex : Robe d'été fleurie"
          value={form.title}
          onChangeText={setField('title')}
          error={errors.title}
          maxLength={TITLE_MAX}
        />
        <AppInput
          label="Description"
          placeholder="Marque, matière, coupe, défauts éventuels…"
          value={form.description}
          onChangeText={setField('description')}
          error={errors.description}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          maxLength={DESCRIPTION_MAX}
          inputStyle={styles.descriptionInput}
        />
        <AppInput
          label="Prix (MAD)"
          icon="cash-outline"
          placeholder="Ex : 150"
          value={form.price}
          onChangeText={setField('price')}
          error={errors.price}
          keyboardType="numeric"
        />

        <ChipSelect label="Catégorie" options={CATEGORY_NAMES} value={form.category} onChange={setField('category')} error={errors.category} />
        <ChipSelect label="Taille" options={SIZES} value={form.size} onChange={setField('size')} error={errors.size} />
        <ChipSelect
          label="Couleur"
          options={COLOR_NAMES}
          value={form.color}
          onChange={setField('color')}
          error={errors.color}
          renderDot={colorHex}
        />
        <ChipSelect label="État" options={CONDITIONS} value={form.condition} onChange={setField('condition')} error={errors.condition} />

        <AppButton
          title={isEdit ? 'Enregistrer les modifications' : "Publier l'annonce"}
          onPress={onSubmit}
          loading={saving}
          disabled={photoLoading}
          style={styles.submit}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerPadding: {
    justifyContent: 'center',
    padding: spacing.lg,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.text,
    marginBottom: spacing.xs + 2,
    marginLeft: 2,
  },
  photo: {
    height: 220,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.accent,
    backgroundColor: colors.input,
    overflow: 'hidden',
  },
  photoError: {
    borderColor: colors.error,
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  photoEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoHint: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.primary,
    marginTop: spacing.sm,
  },
  photoLoading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(42,18,21,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoLink: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.primary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.error,
    marginTop: spacing.xs + 2,
    marginLeft: 2,
  },
  firstField: {
    marginTop: spacing.md,
  },
  descriptionInput: {
    minHeight: 96,
  },
  submit: {
    marginTop: spacing.md,
  },
});
