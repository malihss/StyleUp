import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, fonts } from '../theme/theme';

// Photo d'un article avec gestion des cas difficiles :
// - pas de photo        -> image de remplacement (cintre / t-shirt)
// - photo en chargement -> image de remplacement + petit indicateur
// - photo en erreur     -> image de remplacement + « Photo indisponible »
export default function ProductImage({ uri, style, iconSize = 40, accessibilityLabel }) {
  const [status, setStatus] = useState(uri ? 'loading' : 'error');

  // Nouvelle photo (ex. liste rafraîchie) : on repart de l'état « chargement ».
  useEffect(() => {
    setStatus(uri ? 'loading' : 'error');
  }, [uri]);

  return (
    <View style={[styles.container, style]}>
      {status !== 'loaded' ? (
        <View style={styles.placeholder}>
          <Ionicons name="shirt-outline" size={iconSize} color={colors.accent} />
          {status === 'loading' ? (
            <ActivityIndicator size="small" color={colors.accent} style={styles.spinner} />
          ) : (
            <Text style={styles.text}>Photo indisponible</Text>
          )}
        </View>
      ) : null}

      {uri && status !== 'error' ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          accessibilityLabel={accessibilityLabel}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: colors.accentLight,
  },
  placeholder: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {
    marginTop: 8,
  },
  text: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 6,
  },
});
