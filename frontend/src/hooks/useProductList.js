import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

// Charge une liste d'annonces à chaque fois que l'écran est affiché (ainsi une annonce publiée,
// modifiée ou supprimée sur un autre écran apparaît tout de suite) et gère chargement, erreur
// et « tirer pour rafraîchir ». `loader` doit être stable (useCallback) et renvoyer une Promise de liste.
export default function useProductList(loader) {
  const [state, setState] = useState({ products: [], loading: true, error: '' });
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const products = await loader();
      setState({ products, loading: false, error: '' });
    } catch (error) {
      setState((current) => ({ ...current, loading: false, error: error.message }));
    }
  }, [loader]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const retry = useCallback(() => {
    setState((current) => ({ ...current, loading: true, error: '' }));
    load();
  }, [load]);

  return { ...state, refreshing, refresh, retry };
}
