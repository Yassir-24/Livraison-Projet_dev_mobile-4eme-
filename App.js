import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Image, Button } from 'react-native';
// autre fichier
import ConnexionScreen from './page_connexion/Interface.js';
import {initDB, ajouterUtilisateur} from './database_manageur/database.js'


const Stack = createNativeStackNavigator();
const [texte, setTexte] = useState('');

export default function App() {
	return(
	<NavigationContainer>
	<Stack.Navigator initialRouteName="Interface de connexion">
		<Stack.Screen 
			name="Interface de connexion" 
			component={ ConnexionScreen} 
			options={{ titre : "page connexion" }} />
	</Stack.Navigator>
	</NavigationContainer>
	);
}

const styles = StyleSheet.create({

container: {

	flex: 1,
	
	backgroundColor: '#fff',
	justifyContent: 'center',

},

titre : {
	//font 
	fontSize : 25,
	fontWeight : 'bold',
	//decoration
	textDecorationLine : 'underline',
},

identifiants : {
	//font
	fontSize : 20,
	fontWeight : 'bold',
	//couleur
	color : 'rgb(110,110,110)',
	//margin
	margin : 50,
	marginBottom : 25,
},

txt_input : {

	//margin
	marginLeft : 10,
	marginRight: 30,
	//padding
	padding: 10,
	//font
	fontSize : 20,
	//border
	borderWidth : 3,
	borderColor : 'rgb(0,0,0)',
	borderRadius : 20,
	// pour que le text ne rétricie pas
	width : 300,

	    },

image_mdp : {

	//dimensions
	height : 35,
	width : 35,
	//margin
	marginTop : 5,
	marginLeft: 15,

	    },

// autre view styles
view_horizontale : {

	flexDirection : 'row'

		   },

view_titre : {
	alignItems: 'center',
	justifyContent : 'center',
},

view_button : {

	marginTop: 60,
	marginLeft : 60,
	marginRight: 60,
	padding : 8,
	backgroundColor : 'rgb(0,0,0)',
	borderRadius : 15,
	
}

});
