import { collection, addDoc, getDoc, getDocs, doc, updateDoc, deleteDoc, query } from 'firebase/firestore';
import { db } from './firebase';

const collection_utilisateur  = collection(db, "Users");

// recevoir les users presents dans document user
export const getUser = async () => {
    const donnee = await getDocs(collection_utilisateur);
    const users = donnee.docs.map((doc) => ({ ...doc.data() }));
    return users;
}

// creer un utilisateur
export const creerUser = async (adresse, is_admin , is_client, mdp, nom) => {
    try {
        await addDoc(collection_utilisateur, {adresse, is_admin, is_client, mdp, nom});
    } catch (e) {
        console.error(e);
    }
}

// pour supprimer user

export const suppUser = async (adresse, nom) => {
    try {
        await deleteDoc(collection_utilisateur, {adresse, nom});
    } catch (e) {
        console.error(e);
    }
}