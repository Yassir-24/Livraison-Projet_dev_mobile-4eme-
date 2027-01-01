import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import ConnexionScreen from './page_connexion/Interface';
import InscriptionScreen from './page_inscription/Interface';
import AdminScreen from './page_admin/Interface_admin';
import ClientScreen from './page_client/Interface_client';


const Stack=createNativeStackNavigator();

export default function App(){
    return <NavigationContainer>
        <Stack.Navigator initialRouteName="InterfaceConnexion" screenOptions={{headerShown:false}}>
            <Stack.Screen name="InterfaceConnexion" component={ConnexionScreen}/>
            <Stack.Screen name="InterfaceInscription" component={InscriptionScreen}/>
            <Stack.Screen name="InterfaceAdmin" component={AdminScreen}/>
            <Stack.Screen name="InterfaceClient" component={ClientScreen}/>
        </Stack.Navigator>
    </NavigationContainer>;
    }
