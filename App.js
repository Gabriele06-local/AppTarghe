import 'react-native-url-polyfill/auto';
import 'react-native-get-random-values';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import HomeScreen from './screens/HomeScreen';
import SearchByTextScreen from './screens/SearchByTextScreen';
import SearchByImageScreen from './screens/SearchByImageScreen';
import ResultScreen from './screens/ResultScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#1e5180',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'Ricerca Intelligente Targhe' }} 
        />
        <Stack.Screen 
          name="SearchByText" 
          component={SearchByTextScreen} 
          options={{ title: 'Ricerca Manuale' }} 
        />
        <Stack.Screen 
          name="SearchByImage" 
          component={SearchByImageScreen} 
          options={{ title: 'Carica Immagine' }} 
        />
        <Stack.Screen 
          name="Result" 
          component={ResultScreen} 
          options={{ title: 'Dettagli Veicolo' }} 
        />
      </Stack.Navigator>
      <StatusBar style="light" />
    </NavigationContainer>
  );
} 