import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';
import WelcomeScreen from '../screens/Auth/WelcomeScreen';
import EditProfileScreen from '../screens/Profile/EditProfileScreen';
import CatalogScreen from '../screens/Products/CatalogScreen';
import MyListingsScreen from '../screens/Products/MyListingsScreen';
import ProductDetailsScreen from '../screens/Products/ProductDetailsScreen';
import ProductFormScreen from '../screens/Products/ProductFormScreen';
import { colors, fonts } from '../theme/theme';
import MainTabs from './MainTabs';

const Stack = createNativeStackNavigator();

// Protection des écrans : on déclare des écrans différents selon l'état de connexion.
// Un utilisateur non connecté n'a donc AUCUN moyen d'atteindre MainTabs ou EditProfile,
// et à la déconnexion (ou session expirée) il est renvoyé automatiquement vers Welcome.
export default function RootNavigator() {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.white} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: colors.primary,
        headerTitleStyle: { fontFamily: fonts.titleMedium, fontSize: 18 },
        headerBackButtonDisplayMode: 'minimal',
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      {isAuthenticated ? (
        <Stack.Group>
          <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Modifier le profil' }} />
          {/* Étudiant 2 : catalogue, détails, publication / modification, mes annonces */}
          <Stack.Screen name="Catalog" component={CatalogScreen} options={{ title: 'Catalogue' }} />
          <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} options={{ title: 'Détails' }} />
          <Stack.Screen name="ProductForm" component={ProductFormScreen} options={{ title: 'Nouvelle annonce' }} />
          <Stack.Screen name="MyListings" component={MyListingsScreen} options={{ title: 'Mes annonces' }} />
          {/* Les autres étudiants ajoutent ici leurs écrans de détail (ProductDetails, Checkout, Chat...). */}
        </Stack.Group>
      ) : (
        <Stack.Group screenOptions={{ headerShown: false }}>
          {/* Welcome est le premier écran affiché tant que l'utilisateur n'est pas connecté. */}
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryDark,
  },
});
