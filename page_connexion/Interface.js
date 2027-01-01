import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Button,
  TextInput,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { validerConnexion } from "../database/operation_firebase";
export default function ConnexionScreen({ navigation }) {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <View style={s.container}>
      <View style={s.titleBox}>
        <Text style={s.title}>Connexion</Text>
      </View>
      <Text style={s.label}>Adresse Mail :</Text>
      <View style={s.row}>
        <Image source={require("../assets/mail_icon.png")} style={s.icon} />
        <TextInput
          placeholder="entrez votre adresse mail"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          style={s.input}
        />
      </View>
      <Text style={s.label}>Mot de Passe :</Text>
      <View style={s.row}>
        <Image source={require("../assets/padlock.png")} style={s.icon} />
        <TextInput
          placeholder="entrez votre Mot de Passe"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={s.input}
        />
      </View>
      <View style={s.button}>
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Button
            title="Se connecter"
            color="#fff"
            onPress={async () => {
              setBusy(true);
              try {
                const p = await validerConnexion(email, password);
                navigation.replace(
                  p.role === "admin" ? "InterfaceAdmin" : "InterfaceClient",
                );
              } catch (e) {
                Alert.alert("Connexion impossible", e.message);
              } finally {
                setBusy(false);
              }
            }}
          />
        )}
      </View>
      <TouchableOpacity
        style={s.link}
        onPress={() => navigation.navigate("InterfaceInscription")}
      >
        <Text>Créer un compte</Text>
      </TouchableOpacity>
    </View>
  );
}
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 10 },
  titleBox: { alignItems: "center", marginTop: 50 },
  title: {
    fontSize: 25,
    fontWeight: "bold",
    fontStyle: "italic",
    marginBottom: 30,
  },
  label: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#777",
    margin: 30,
    marginBottom: 20,
  },
  row: { flexDirection: "row", alignItems: "center" },
  icon: { height: 35, width: 35, marginLeft: 15 },
  input: {
    marginHorizontal: 10,
    padding: 10,
    fontSize: 17,
    borderWidth: 2,
    borderColor: "#000",
    borderRadius: 20,
    flex: 1,
  },
  button: {
    marginTop: 60,
    marginHorizontal: 60,
    padding: 8,
    backgroundColor: "#000",
    borderRadius: 15,
  },
  link: {
    marginTop: 25,
    marginHorizontal: 70,
    padding: 13,
    borderWidth: 2,
    borderColor: "#000",
    borderRadius: 15,
    alignItems: "center",
  },
});
