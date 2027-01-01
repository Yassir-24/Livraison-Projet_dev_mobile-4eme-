import React, { useEffect } from 'react';
import { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert, Image, TextInput } from 'react-native';
import { getUserAdresse, getUserStatus } from '../database/operation_firebase';


export default function InformationTab( {navigation} ) {

    const user_adresse = getUserAdresse();
    const [user_status, setUserStatus] = useState('non déterminé');

    useEffect( () => {
        
        getUserStatus(user_adresse).then((admin)=>{
            setUserStatus(admin ? 'vous êtes un admin' : 'vous êtes un client');
        })

    }, [])

    const mail_icon = require('../assets/mail_icon.png');
    const status_icon = require('../assets/parametre.png');

    return (
        <View style = {styles.view_principale}>
            <View style={styles.view_horizontale_adresse}>
                <Image source = {mail_icon} style={styles.image_adresse} />
                <Text style={styles.adresse}> 
                    { user_adresse }
                </Text>
                
            </View>
            <View style={styles.view_button}>
                <Button title='changer mon adresse' color={'#FFF'} />
            </View>
            
            <View style={styles.view_horizontale_adresse}>
                <Image source = {status_icon} style={styles.image_adresse} />
                <Text style={styles.adresse}> 
                    { user_status }
                </Text>
            </View>

            <View style={styles.view_button}>
                <Button title='changer mot de passe' color={'#FFF'} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    view_principale : {
        flex : 1,
        backgroundColor: '#fff',
		paddingTop: 10,
        borderWidth : 3,
        borderColor : '#000',
        borderRadius : 10,
        margin : 30,
    },

    adresse : {
        marginLeft : 30,
        fontSize : 20,
        fontWeight : 'bold',
    },

    image_adresse : {


		height: 25,
		width: 25,

		marginLeft: 20,
	},

    view_horizontale_adresse: {

		flexDirection: 'row',
        marginTop : 50,
	},
    view_button : {
        backgroundColor : 'rgb(44, 179, 44)',
        borderWidth : 3,
        borderRadius : 10,
        borderColor : '#000',
        marginRight : 30,
        marginLeft : 30,
        marginTop : 20,
    },
});