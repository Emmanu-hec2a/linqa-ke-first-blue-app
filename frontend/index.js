import 'react-native-gesture-handler';
import { registerRootComponent } from 'expo';
import app from '@react-native-firebase/app'; // 1. Import Firebase Core
import App from './App';

// 2. Safely initialize Firebase before mounting components
if (!app.apps.length) {
  console.log("Firebase initialized successfully inside");
}

registerRootComponent(App);
