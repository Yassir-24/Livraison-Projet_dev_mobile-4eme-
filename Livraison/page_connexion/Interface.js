import { useState } from 'react'
import { View, Text, StyleSheet, Image, Button, TextInput } from 'react-native'
import { auth } from '../database/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
// test
import { getUser, creerUser} from '../database/operation_firebase';


export default function ConnexionScreen() {

	const [adresse, setAdresse] = useState('');
	const [mdp, setMotDePasse] = useState('');

	const mail_icon = require('../assets/mail_icon.png');
	const mdp_icon = require('../assets/padlock.png');

	// try catch si mdp est moins de 8 characteres, j sais pas comment bypass cette
	// recommendation de google -_-

	const se_connecter = async () => {
		try {
			await createUserWithEmailAndPassword(auth, adresse, mdp);
		} catch (e){
			console.error(e);
		}
	}

	// test
	const utilisateur = getUser();

	return (
		<View style={styles.container}>

			<View style={styles.view_titre}>
				<Text style={styles.titre}> Bienvenue </Text>
			</View>	<Text style={styles.identifiants}> adresse Mail : </Text>

			<View style={styles.view_horizontale}>
				<Image source={mail_icon} style={styles.image_mdp} />
				<TextInput placeholder='entrez votre adresse mail'
					onChangeText={setAdresse} value={adresse} style={styles.txt_input}
				/>
			</View>

			<Text style={styles.identifiants}> Mot de Passe : </Text>

			<View style={styles.view_horizontale}>
				<Image source={mdp_icon} style={styles.image_mdp} />
				<TextInput placeholder='entrez votre Mot de Passe'
					onChangeText={setMotDePasse} value={mdp}
					style={styles.txt_input} secureTextEntry={true}
				/>
			</View>

			<View style={styles.view_button} >
				<Button title="S'inscrire" color='#FFFFFFFF' 
				onPress={ () => creerUser(adresse , false, true, mdp, 'empty')} 
				/>

			</View>
		</View>
	);
}


const styles = StyleSheet.create({

	container: {

		flex: 1,

		backgroundColor: '#fff',
		paddingTop: 50

	},

	titre: {

		fontSize: 25,
		fontWeight: 'bold',
		borderBottomWidth: 3,
		fontStyle: 'italic',
	},

	identifiants: {

		fontSize: 20,
		fontWeight: 'bold',

		color: 'rgb(110,110,110)',

		margin: 50,
		marginBottom: 25,
	},

	txt_input: {


		marginLeft: 10,
		marginRight: 30,

		padding: 10,

		fontSize: 20,

		borderWidth: 3,
		borderColor: 'rgb(0,0,0)',
		borderRadius: 20,

		width: 300,

	},

	image_mdp: {


		height: 35,
		width: 35,

		marginTop: 5,
		marginLeft: 15,

	},


	view_horizontale: {

		flexDirection: 'row'

	},

	view_titre: {
		alignItems: 'center',
		justifyContent: 'center',
	},

	view_button: {

		marginTop: 60,
		marginLeft: 60,
		marginRight: 60,
		padding: 8,
		backgroundColor: 'rgb(0,0,0)',
		borderRadius: 15,

	}

});
