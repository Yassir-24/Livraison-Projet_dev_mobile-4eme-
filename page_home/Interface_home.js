import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import InformationTab from './page_information';





const Tab = createBottomTabNavigator();

export default function HomeScreen({ navigation }) {
    return (
        <Tab.Navigator>
            <Tab.Screen
                name = "information"
                component={InformationTab}
            />

            <Tab.Screen
                name = "acceuil"
                component={InformationTab}
            />
        </Tab.Navigator>

    );
}

const styles = StyleSheet.create({
    
});