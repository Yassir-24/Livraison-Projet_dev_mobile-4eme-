import * as SQLite from 'expo-sqlite';

let db; 

export const initDB = async () => {
	if(!db){
		db = await SQLite.OpenDatabaseAsync('../database/data.db');
	}
	await db.execAsync(`
			CREATE TABLE IF NOT EXISTS Utilisateurs (
				id INTEGER PRIMARY KEY AUTOINCREMENT,
				adresse VARCHAR(20) NOT NULL,
				mdp VARCHAR(20) NOT NULL,
			        nom VARCHAR(10),
		   	        is_admin Boolean default false
				);
			`);
}

export const ajouterUtilisateur = async (tableau) => {
	await db.runAsync('insert into (tableau) values (?)', [tableau] );
}
