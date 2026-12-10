import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import TabBar from '../components/TabBar';
import PlaceholderScreen from '../screens/Placeholder/PlaceholderScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';

const Tab = createBottomTabNavigator();

// Onglets principaux (visibles uniquement une fois connecté).
// tabBarIconName = nom d'icône Ionicons (la version "-outline" est utilisée quand l'onglet est inactif).
// Les PlaceholderScreen seront remplacés par les écrans des autres étudiants.
export default function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tab.Screen
        name="Home"
        component={PlaceholderScreen}
        options={{ title: 'Accueil', tabBarIconName: 'home' }}
        initialParams={{ icon: 'home-outline', title: 'Accueil', owner: 'Étudiant 2' }}
      />
      <Tab.Screen
        name="Cart"
        component={PlaceholderScreen}
        options={{ title: 'Panier', tabBarIconName: 'cart' }}
        initialParams={{ icon: 'cart-outline', title: 'Panier', owner: 'Étudiant 4' }}
      />
      <Tab.Screen
        name="Favorites"
        component={PlaceholderScreen}
        options={{ title: 'Favoris', tabBarIconName: 'heart' }}
        initialParams={{ icon: 'heart-outline', title: 'Favoris', owner: 'Étudiant 3' }}
      />
      <Tab.Screen
        name="Messages"
        component={PlaceholderScreen}
        options={{ title: 'Messages', tabBarIconName: 'chatbubbles' }}
        initialParams={{ icon: 'chatbubbles-outline', title: 'Messages', owner: 'Étudiant 5' }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil', tabBarIconName: 'person' }} />
    </Tab.Navigator>
  );
}
