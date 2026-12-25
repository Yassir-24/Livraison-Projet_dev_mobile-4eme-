import {useState} from 'react'
import { View, Text, StyleSheet, Image, Button, TextInput } from 'react-native'
import {initDB, ajouterUtilisateur} from '../database_manageur/database.js'


export default function ConnexionScreen() {

	const [adresse, setAdresse] = useState('');
	const [mdp, setMotDePasse] = useState('');

	const mail_icon = require('../assets/mail_icon.png');
	const mdp_icon = require('../assets/padlock.png');

// test du sql
	const [text, setText] = useState('');

	return (
			<View style={styles.container}>
			`// view interface label`
			<View style={styles.view_titre }>
				<Text style={ styles.titre }> Bienvenue </Text>
			</View>	<Text style={styles.identifiants}> adresse Mail : </Text>
			`//view adresse`
			<View style={styles.view_horizontale}>
			<Image source={mail_icon} style={styles.image_mdp}/>
			<TextInput placeholder='entrez votre adresse mail'
			onChangeText = {setAdresse} value={adresse} style={styles.txt_input}
			/>
			</View>

			<Text style={styles.identifiants}> Mot de Passe : </Text>
			`// view mdp`
			<View style={styles.view_horizontale}>
			<Image source={mdp_icon} style={styles.image_mdp}/>
			<TextInput placeholder='entrez votre Mot de Passe'
				onChangeText = {setMotDePasse} value={mdp} 
				style={styles.txt_input} secureTextEntry={true}
			/>
			</View>

			<View style={styles.view_button} >
			<Button title='Se Connecter' color='#FFFFFFFF' 
				onPress={async () => {setText(adresse, mdp);
				ajouterUtilisateur(text); }}>
			</Button>
			</View>
			</View>
	);
}


const styles = StyleSheet.create({

container: {

	flex: 1,
	
	backgroundColor: '#fff',
	paddingTop : 50

},

titre : {
	//font `
	fontSize : 25,
	fontWeight : 'bold',
	borderBottomWidth : 3,
	fontStyle: 'italic',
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
