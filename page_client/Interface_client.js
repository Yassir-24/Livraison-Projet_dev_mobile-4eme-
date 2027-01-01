import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Share,
  ActivityIndicator,
} from "react-native";
import { auth } from "../database/firebase";
import {
  deconnexion,
  creerColis,
  demanderRemboursement,
  modifierProfil,
  marquerNotificationLue,
  renvoyerColisRetour,
  ecouterMesColis,
  ecouterMesNotifications,
  ecouterMesPaiements,
  ecouterMesRemboursements,
  ecouterMonProfil,
} from "../database/operation_firebase";

const VILLES = [
  "Casablanca",
  "Rabat",
  "Salé",
  "Témara",
  "Marrakech",
  "Fès",
  "Tanger",
  "Agadir",
  "Meknès",
  "Oujda",
  "Kénitra",
  "Tétouan",
  "Safi",
  "El Jadida",
  "Béni Mellal",
  "Nador",
  "Mohammedia",
  "Settat",
  "Khouribga",
  "Laâyoune",
  "Dakhla",
];
const LABELS = {
  en_attente: "En attente de validation",
  confirme: "Confirmé",
  expedie_au_centre: "Expédié au centre",
  mise_en_distribution: "Mis en distribution",
  livre: "Livré",
  retour: "Retour",
  annule: "Annulé",
  rembourse: "Remboursé",
};
const EMPTY = {
  destinataire: "",
  telephone1: "",
  telephone2: "",
  adresse: "",
  ville: "Casablanca",
  categorie: "",
  prix: "",
  note: "",
  ouvrirColis: false,
  essayage: false,
  echange: false,
  colisEchangeId: "",
};
export default function ClientScreen({ navigation }) {
  const [tab, setTab] = useState("Accueil"),
    [colis, setColis] = useState([]),
    [notes, setNotes] = useState([]),
    [payments, setPayments] = useState([]),
    [refunds, setRefunds] = useState([]),
    [profile, setProfile] = useState({
      nom: "",
      email: "",
      shopName: "",
      telephone: "",
      ville: "",
      adresse: "",
    }),
    [form, setForm] = useState(EMPTY),
    [selected, setSelected] = useState(null),
    [refundId, setRefundId] = useState(""),
    [refundAmount, setRefundAmount] = useState(""),
    [refundReason, setRefundReason] = useState(""),
    [loading, setLoading] = useState(false),
    [page, setPage] = useState(0),
    [returnName, setReturnName] = useState(""),
    [returnPhone, setReturnPhone] = useState(""),
    [returnAddress, setReturnAddress] = useState(""),
    [returnCity, setReturnCity] = useState("");
  const uid = auth.currentUser?.uid;
  useEffect(() => {
    const a = ecouterMesColis(uid, setColis),
      b = ecouterMesNotifications(uid, setNotes),
      c = ecouterMesPaiements(uid, setPayments),
      d = ecouterMesRemboursements(uid, setRefunds),
      e = ecouterMonProfil(uid, (p) =>
        setProfile({
          nom: p.nom || "",
          email: p.email || "",
          shopName: p.shopName || "",
          telephone: p.telephone || "",
          ville: p.ville || "",
          adresse: p.adresse || "",
        }),
      );
    return () => {
      a();
      b();
      c();
      d();
      e();
    };
  }, [uid]);
  const actifs = colis.filter(
    (c) => !["annule", "rembourse"].includes(c.status),
  );
  const filtered = useMemo(
    () =>
      colis
        .slice()
        .sort(
          (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0),
        ),
    [colis],
  );
  const pageItems = filtered.slice(page * 10, page * 10 + 10);
  const set = (k, v) => setForm((old) => ({ ...old, [k]: v }));
  const btn = (label, fn, primary = false) => (
    <TouchableOpacity onPress={fn} style={[s.button, primary && s.primary]}>
      <Text style={[s.buttonText, primary && { color: "#fff" }]}>{label}</Text>
    </TouchableOpacity>
  );
  const saveParcel = async () => {
    if (
      !form.destinataire ||
      !form.telephone1 ||
      !form.adresse ||
      !form.ville ||
      !form.categorie ||
      !form.prix ||
      Number(form.prix) < 0
    ) {
      Alert.alert(
        "Informations manquantes",
        "Remplissez les champs obligatoires et vérifiez le prix.",
      );
      return;
    }
    if (form.echange && !form.colisEchangeId) {
      Alert.alert("Échange", "Choisissez le colis à échanger.");
      return;
    }
    setLoading(true);
    try {
      await creerColis({ ...form, prix: Number(form.prix) }, uid);
      setForm(EMPTY);
      setTab("Colis");
      Alert.alert(
        "Colis créé",
        "Votre colis a été envoyé à l’administrateur pour validation.",
      );
    } catch (e) {
      Alert.alert("Erreur", e.message);
    } finally {
      setLoading(false);
    }
  };
  const shareLabel = async (c) => {
    const content = `ETIQUETTE DE LIVRAISON\nCode : ${c.code || c.id}\nDestinataire : ${c.destinataire}\nTéléphone : ${c.telephone1}\nTéléphone 2 : ${c.telephone2 || "—"}\nAdresse : ${c.adresse}\nVille : ${c.ville}\nProduit : ${c.categorie}\nPrix : ${c.prix} DH\nNote : ${c.note || "—"}`;
    try {
      await Share.share({
        message: content,
        title: `Etiquette ${c.code || c.id}`,
      });
    } catch (e) {
      Alert.alert("Erreur", e.message);
    }
  };
  const saveProfile = async () => {
    setLoading(true);
    try {
      await modifierProfil(uid, profile);
      Alert.alert("Succès", "Informations personnelles mises à jour.");
    } catch (e) {
      Alert.alert("Erreur", e.message);
    } finally {
      setLoading(false);
    }
  };
  const refund = async () => {
    const c = colis.find((x) => x.id === refundId);
    if (
      !c ||
      !refundAmount ||
      Number(refundAmount) <= 0 ||
      Number(refundAmount) > Number(c.prix)
    ) {
      Alert.alert(
        "Vérification",
        "Choisissez un colis et un montant valide, inférieur ou égal au prix du colis.",
      );
      return;
    }
    try {
      await demanderRemboursement({
        colis: c,
        montant: Number(refundAmount),
        ownerUid: uid,
        clientEmail: profile.email,
        motif: refundReason,
      });
      setRefundId("");
      setRefundAmount("");
      setRefundReason("");
      Alert.alert(
        "Demande envoyée",
        "Votre demande sera étudiée par l’administrateur.",
      );
    } catch (e) {
      Alert.alert("Erreur", e.message);
    }
  };
  const resend = async (c) => {
    if (!returnName || !returnPhone || !returnAddress || !returnCity) {
      Alert.alert(
        "Champs requis",
        "Complétez les informations du nouveau destinataire.",
      );
      return;
    }
    try {
      await renvoyerColisRetour(
        c,
        {
          nom: returnName,
          telephone: returnPhone,
          adresse: returnAddress,
          ville: returnCity,
        },
        uid,
      );
      setSelected(null);
      setReturnName("");
      setReturnPhone("");
      setReturnAddress("");
      setReturnCity("");
      Alert.alert(
        "Demande envoyée",
        "Le nouveau colis attend la validation de l’administrateur.",
      );
    } catch (e) {
      Alert.alert("Erreur", e.message);
    }
  };
  const field = (
    label,
    value,
    onChange,
    placeholder = "",
    keyboardType = "default",
  ) => (
    <View style={{ marginBottom: 10 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        value={String(value ?? "")}
        onChangeText={onChange}
        placeholder={placeholder || label}
        keyboardType={keyboardType}
        style={s.input}
      />
    </View>
  );
  const toggle = (label, key) => (
    <TouchableOpacity onPress={() => set(key, !form[key])} style={s.checkRow}>
      <Text style={s.checkbox}>{form[key] ? "☑" : "□"}</Text>
      <Text style={s.label}>{label}</Text>
    </TouchableOpacity>
  );
  const parcelCard = (c) => (
    <TouchableOpacity key={c.id} style={s.card} onPress={() => setSelected(c)}>
      <View style={{ flex: 1 }}>
        <Text style={s.code}>{c.code || c.id}</Text>
        <Text style={s.name}>{c.destinataire}</Text>
        <Text style={s.muted}>
          {c.telephone1} · {c.ville} · {c.prix} DH
        </Text>
        <Text style={s.status}>{LABELS[c.status] || c.status}</Text>
      </View>
      <Text style={s.arrow}>›</Text>
    </TouchableOpacity>
  );
  return (
    <View style={s.root}>
      <View style={s.header}>
        <View>
          <Text style={s.brand}>{profile.shopName || "LIVRAISON"}</Text>
          <Text style={s.muted}>Espace client</Text>
        </View>
        <TouchableOpacity onPress={() => setTab("Notifications")}>
          <Text style={s.bell}>♧ {notes.filter((n) => !n.read).length}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() =>
            Alert.alert("Déconnexion", "Voulez-vous quitter ?", [
              { text: "Annuler", style: "cancel" },
              {
                text: "Quitter",
                onPress: async () => {
                  await deconnexion();
                  navigation.reset({
                    index: 0,
                    routes: [{ name: "InterfaceConnexion" }],
                  });
                },
              },
            ])
          }
        >
          <Text style={s.logout}>Quitter</Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={s.nav}
      >
        {[
          "Accueil",
          "Colis",
          "Nouveau colis",
          "Étiquettes",
          "Remboursement",
          "Finances",
          "Retours",
          "Profil",
          "Notifications",
        ].map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => {
              setTab(t);
              setSelected(null);
            }}
            style={[s.navItem, tab === t && s.navActive]}
          >
            <Text style={[s.navText, tab === t && s.navTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <ScrollView contentContainerStyle={s.content}>
        {tab === "Accueil" && (
          <>
            <Text style={s.title}>Tableau de bord</Text>
            <View style={s.stats}>
              {[
                ["Total colis", colis.length],
                ["Livrés", colis.filter((c) => c.status === "livre").length],
                ["Retours", colis.filter((c) => c.status === "retour").length],
                [
                  "En attente",
                  colis.filter((c) => c.status === "en_attente").length,
                ],
              ].map(([n, v]) => (
                <View key={n} style={s.stat}>
                  <Text style={s.statNumber}>{v}</Text>
                  <Text style={s.muted}>{n}</Text>
                </View>
              ))}
            </View>
            <View style={s.card}>
              <Text style={s.name}>Bonjour {profile.nom || "!"}</Text>
              <Text style={s.muted}>
                Retrouvez ici le suivi de vos expéditions et vos informations
                financières.
              </Text>
              {btn(
                "Créer un nouveau colis",
                () => setTab("Nouveau colis"),
                true,
              )}
            </View>
            <Text style={s.section}>Derniers colis</Text>
            {filtered.slice(0, 4).map(parcelCard)}
          </>
        )}
        {tab === "Nouveau colis" && (
          <>
            <Text style={s.title}>Nouveau colis</Text>
            <View style={s.card}>
              {field("Nom du destinataire", form.destinataire, (v) =>
                set("destinataire", v),
              )}
              {field(
                "Téléphone 1",
                form.telephone1,
                (v) => set("telephone1", v),
                "06xxxxxxxx",
                "phone-pad",
              )}
              {field(
                "Téléphone 2",
                form.telephone2,
                (v) => set("telephone2", v),
                "Optionnel",
                "phone-pad",
              )}
              {field("Adresse", form.adresse, (v) => set("adresse", v))}
              <Text style={s.label}>Ville (Maroc)</Text>
              <ScrollView horizontal style={{ marginVertical: 8 }}>
                {VILLES.map((v) => (
                  <TouchableOpacity
                    key={v}
                    onPress={() => set("ville", v)}
                    style={[s.city, form.ville === v && s.cityActive]}
                  >
                    <Text style={{ color: form.ville === v ? "#fff" : "#333" }}>
                      {v}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {field("Catégorie du produit", form.categorie, (v) =>
                set("categorie", v),
              )}
              {field(
                "Prix (DH)",
                form.prix,
                (v) => set("prix", v),
                "0",
                "decimal-pad",
              )}
              {field(
                "Note",
                form.note,
                (v) => set("note", v),
                "Informations complémentaires",
              )}
              {toggle("Ouvrir le colis", "ouvrirColis")}
              {toggle("Essayage", "essayage")}
              {toggle("Échange", "echange")}
              {form.echange && (
                <>
                  <Text style={s.label}>Colis à échanger</Text>
                  {colis
                    .filter((c) => c.status === "livre")
                    .map((c) => (
                      <TouchableOpacity
                        key={c.id}
                        onPress={() => set("colisEchangeId", c.id)}
                        style={s.checkRow}
                      >
                        <Text style={s.checkbox}>
                          {form.colisEchangeId === c.id ? "◉" : "○"}
                        </Text>
                        <Text style={s.label}>
                          {c.code} — {c.destinataire}
                        </Text>
                      </TouchableOpacity>
                    ))}
                </>
              )}
              {loading ? (
                <ActivityIndicator color="#20864b" />
              ) : (
                btn("Créer le colis", saveParcel, true)
              )}
            </View>
          </>
        )}
        {tab === "Colis" && (
          <>
            <Text style={s.title}>Mes colis</Text>
            {filtered.length ? (
              filtered.map(parcelCard)
            ) : (
              <Text style={s.muted}>Aucun colis enregistré.</Text>
            )}
            <View style={s.pagination}>
              {btn("Précédent", () => setPage(Math.max(0, page - 1)))}
              <Text style={s.muted}>Page {page + 1}</Text>
              {btn("Suivant", () =>
                setPage((page + 1) * 10 < filtered.length ? page + 1 : page),
              )}
            </View>
          </>
        )}
        {tab === "Étiquettes" && (
          <>
            <Text style={s.title}>Étiquettes des colis</Text>
            <Text style={s.muted}>
              Sélectionnez un colis puis partagez son étiquette avec les
              informations de livraison.
            </Text>
            {colis
              .filter((c) => c.status !== "annule")
              .map((c) => (
                <View key={c.id} style={s.card}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.code}>{c.code}</Text>
                    <Text style={s.name}>{c.destinataire}</Text>
                    <Text style={s.muted}>
                      {c.ville} · {c.prix} DH
                    </Text>
                  </View>
                  {btn("Partager", () => shareLabel(c), true)}
                </View>
              ))}
          </>
        )}
        {tab === "Remboursement" && (
          <>
            <Text style={s.title}>Demander un remboursement</Text>
            <View style={s.card}>
              <Text style={s.label}>Choisir un colis</Text>
              {colis
                .filter((c) => ["livre", "retour"].includes(c.status))
                .map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => {
                      setRefundId(c.id);
                      setRefundAmount(String(c.prix || ""));
                    }}
                    style={s.checkRow}
                  >
                    <Text style={s.checkbox}>
                      {refundId === c.id ? "◉" : "○"}
                    </Text>
                    <Text style={s.label}>
                      {c.code} — {c.destinataire} ({c.prix} DH)
                    </Text>
                  </TouchableOpacity>
                ))}
              {field(
                "Montant à rembourser (DH)",
                refundAmount,
                setRefundAmount,
                "Montant",
                "decimal-pad",
              )}
              {field(
                "Motif",
                refundReason,
                setRefundReason,
                "Motif (facultatif)",
              )}
              {btn("Envoyer la demande", refund, true)}
            </View>
            <Text style={s.section}>Mes demandes</Text>
            {refunds.map((r) => (
              <View key={r.id} style={s.card}>
                <Text style={s.code}>{r.colisCode}</Text>
                <Text style={s.muted}>
                  {r.montant} DH · {r.status}
                </Text>
              </View>
            ))}
          </>
        )}
        {tab === "Finances" && (
          <>
            <Text style={s.title}>Mon compte</Text>
            <View style={s.stats}>
              <View style={s.stat}>
                <Text style={s.statNumber}>
                  {payments
                    .filter((p) => p.type === "versement")
                    .reduce((a, p) => a + Number(p.montant || 0), 0)}{" "}
                  DH
                </Text>
                <Text style={s.muted}>Versements</Text>
              </View>
              <View style={s.stat}>
                <Text style={s.statNumber}>
                  {payments
                    .filter((p) => p.type === "remboursement")
                    .reduce((a, p) => a + Number(p.montant || 0), 0)}{" "}
                  DH
                </Text>
                <Text style={s.muted}>Remboursements</Text>
              </View>
            </View>
            <Text style={s.section}>Historique financier</Text>
            {payments.map((p) => (
              <View key={p.id} style={s.card}>
                <Text style={s.name}>
                  {p.type === "versement" ? "Versement" : "Remboursement"}
                </Text>
                <Text style={s.muted}>
                  {p.status} · {p.montant} DH
                </Text>
              </View>
            ))}
            {!payments.length && (
              <Text style={s.muted}>Aucune opération pour le moment.</Text>
            )}
          </>
        )}
        {tab === "Retours" && (
          <>
            <Text style={s.title}>Renvoi des colis retournés</Text>
            {colis
              .filter((c) => c.status === "retour")
              .map((c) => (
                <View key={c.id} style={s.card}>
                  <Text style={s.code}>{c.code}</Text>
                  <Text style={s.name}>{c.destinataire}</Text>
                  <Text style={s.muted}>
                    {c.ville} · {c.adresse}
                  </Text>
                  {btn(
                    "Renvoyer à un autre destinataire",
                    () => setSelected(c),
                    true,
                  )}
                </View>
              ))}
            {!colis.some((c) => c.status === "retour") && (
              <Text style={s.muted}>Aucun colis retourné.</Text>
            )}
          </>
        )}
        {tab === "Profil" && (
          <>
            <Text style={s.title}>Informations personnelles</Text>
            <View style={s.card}>
              {field("Nom complet", profile.nom, (v) =>
                setProfile({ ...profile, nom: v }),
              )}
              {field("Email", profile.email, () => {}, "Email")}
              {field("Nom de la boutique", profile.shopName, (v) =>
                setProfile({ ...profile, shopName: v }),
              )}
              {field("Téléphone", profile.telephone, (v) =>
                setProfile({ ...profile, telephone: v }),
              )}
              {field("Ville", profile.ville, (v) =>
                setProfile({ ...profile, ville: v }),
              )}
              {field("Adresse", profile.adresse, (v) =>
                setProfile({ ...profile, adresse: v }),
              )}
              {btn("Enregistrer les modifications", saveProfile, true)}
              {btn("Changer mon mot de passe", () =>
                Alert.alert(
                  "Mot de passe",
                  "Utilisez « Mot de passe oublié » depuis la connexion pour recevoir un lien de réinitialisation.",
                ),
              )}
            </View>
          </>
        )}
        {tab === "Notifications" && (
          <>
            <Text style={s.title}>Notifications</Text>
            {notes
              .slice()
              .sort(
                (a, b) =>
                  (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0),
              )
              .map((n) => (
                <TouchableOpacity
                  key={n.id}
                  onPress={() => marquerNotificationLue(n.id)}
                  style={[s.card, !n.read && s.unread]}
                >
                  <Text style={s.name}>{n.title}</Text>
                  <Text style={s.muted}>{n.message}</Text>
                  <Text style={s.status}>
                    {n.read
                      ? "Lue"
                      : "Nouvelle — toucher pour marquer comme lue"}
                  </Text>
                </TouchableOpacity>
              ))}
            {!notes.length && <Text style={s.muted}>Aucune notification.</Text>}
          </>
        )}
        {selected && (
          <View style={s.overlay}>
            <View style={s.modal}>
              <Text style={s.title}>Détails du colis</Text>
              <Text style={s.code}>{selected.code}</Text>
              <Text style={s.name}>{selected.destinataire}</Text>
              <Text style={s.muted}>
                {selected.telephone1} · {selected.adresse} · {selected.ville}
              </Text>
              <Text style={s.status}>
                {LABELS[selected.status] || selected.status}
              </Text>
              <Text style={s.label}>Historique des statuts</Text>
              {(selected.historiqueStatuts || []).map((h, i) => (
                <Text key={i} style={s.muted}>
                  • {LABELS[h.status] || h.status}
                </Text>
              ))}
              {selected.status === "retour" && (
                <>
                  {field("Nouveau destinataire", returnName, setReturnName)}
                  {field("Téléphone", returnPhone, setReturnPhone)}
                  {field("Adresse", returnAddress, setReturnAddress)}
                  {field("Ville", returnCity, setReturnCity)}
                  {btn("Confirmer le renvoi", () => resend(selected), true)}
                </>
              )}
              {btn("Partager étiquette", () => shareLabel(selected))}
              {btn("Fermer", () => setSelected(null))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f5f7f6" },
  header: {
    paddingTop: 44,
    paddingHorizontal: 17,
    paddingBottom: 13,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { fontSize: 20, fontWeight: "bold", color: "#20864b" },
  muted: { color: "#777", fontSize: 13, marginTop: 4 },
  logout: { color: "#b33", fontWeight: "600" },
  bell: { fontSize: 17, color: "#20864b" },
  nav: {
    maxHeight: 48,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: "#e4eae5",
  },
  navItem: {
    paddingHorizontal: 13,
    paddingVertical: 13,
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  navActive: { borderBottomColor: "#20864b" },
  navText: { color: "#777", fontWeight: "600" },
  navTextActive: { color: "#20864b" },
  content: { padding: 15, paddingBottom: 45 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#26342a",
    marginBottom: 15,
  },
  section: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10,
    color: "#26342a",
  },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 12 },
  stat: {
    width: "48%",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e7ece8",
  },
  statNumber: { fontSize: 24, fontWeight: "bold", color: "#20864b" },
  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e7ece8",
  },
  code: { fontWeight: "bold", color: "#20864b" },
  name: { fontWeight: "bold", fontSize: 16, marginTop: 4, color: "#202923" },
  status: { color: "#9a6b19", fontWeight: "600", fontSize: 12, marginTop: 6 },
  arrow: { fontSize: 25, color: "#20864b" },
  button: {
    padding: 11,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#20864b",
    alignItems: "center",
    marginTop: 9,
  },
  primary: { backgroundColor: "#20864b" },
  buttonText: { fontWeight: "bold", color: "#20864b" },
  label: { fontWeight: "600", color: "#4b554d", marginBottom: 5 },
  input: {
    backgroundColor: "#fff",
    padding: 11,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#dce4de",
  },
  city: {
    padding: 9,
    backgroundColor: "#eef2ef",
    borderRadius: 8,
    marginRight: 7,
  },
  cityActive: { backgroundColor: "#20864b" },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    gap: 8,
  },
  checkbox: { fontSize: 20, color: "#20864b" },
  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 12,
  },
  unread: { borderLeftWidth: 4, borderLeftColor: "#20864b" },
  overlay: {
    backgroundColor: "#0007",
    padding: 15,
    borderRadius: 12,
    marginVertical: 12,
  },
  modal: { backgroundColor: "#fff", padding: 16, borderRadius: 12 },
});
