import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  addDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  arrayUnion,
} from "firebase/firestore";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { db, auth } from "./firebase";
export const creerUser = async ({ email, password, nom, shopName }) => {
  const c = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await setDoc(doc(db, "users", c.user.uid), {
    uid: c.user.uid,
    email: email.trim().toLowerCase(),
    nom: nom.trim(),
    shopName: shopName.trim(),
    role: "client",
    active: false,
    createdAt: serverTimestamp(),
  });
  await signOut(auth);
  return true;
};
export const validerConnexion = async (email, password) => {
  const c = await signInWithEmailAndPassword(auth, email.trim(), password);
  const s = await getDoc(doc(db, "users", c.user.uid));
  if (!s.exists()) {
    await signOut(auth);
    throw new Error("Profil utilisateur introuvable.");
  }
  const p = s.data();
  if (!p.active) {
    await signOut(auth);
    throw new Error("Votre compte attend la validation de l'administrateur.");
  }
  return p;
};
export const deconnexion = () => signOut(auth);
export const ecouterCollection = (name, cb) =>
  onSnapshot(query(collection(db, name)), (s) =>
    cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
  );
export const changerStatutColis = async (c, status, adminUid) => {
  await updateDoc(doc(db, "colis", c.id), {
    status,
    updatedAt: serverTimestamp(),
    updatedBy: adminUid,
    historiqueStatuts: arrayUnion({ status, at: new Date(), by: adminUid }),
  });
  await addDoc(collection(db, "notifications"), {
    userUid: c.ownerUid,
    colisId: c.id,
    title: "Mise à jour du colis",
    message: `Le colis ${c.code || c.id} est maintenant : ${status}.`,
    read: false,
    createdAt: serverTimestamp(),
  });
};
export const validerClient = async (c, active = true) => {
  await updateDoc(doc(db, "users", c.id), { active });
  if (active)
    await addDoc(collection(db, "notifications"), {
      userUid: c.id,
      title: "Compte activé",
      message: "Votre compte est maintenant actif. Vous pouvez vous connecter.",
      read: false,
      createdAt: serverTimestamp(),
    });
};
export const enregistrerPaiement = async (data) => {
  const ref = await addDoc(collection(db, "paiements"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  if (data.clientUid)
    await addDoc(collection(db, "notifications"), {
      userUid: data.clientUid,
      title: "Opération financière",
      message: `Un ${data.type} de ${data.montant} DH a été enregistré.`,
      read: false,
      createdAt: serverTimestamp(),
    });
  return ref;
};
export const creerColis = async (data, ownerUid) => {
  const ref = doc(collection(db, "colis"));
  await setDoc(ref, {
    ...data,
    code: `COL-${Date.now().toString(36).toUpperCase()}-${ref.id.slice(0, 5).toUpperCase()}`,
    ownerUid,
    status: "en_attente",
    historiqueStatuts: [{ status: "en_attente", at: new Date(), by: ownerUid }],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await addDoc(collection(db, "notifications"), {
    userUid: ownerUid,
    title: "Nouveau colis envoyé",
    message: `Votre colis ${ref.id} attend validation.`,
    read: false,
    createdAt: serverTimestamp(),
  });
  return ref.id;
};
export const reinitialiserMotDePasse = (email) =>
  sendPasswordResetEmail(auth, email);
export const changerMotDePasse = (password) =>
  updatePassword(auth.currentUser, password);

export const modifierProfil = async (uid, data) =>
  updateDoc(doc(db, "users", uid), {
    nom: data.nom.trim(),
    shopName: data.shopName.trim(),
    telephone: data.telephone.trim(),
    ville: data.ville.trim(),
    adresse: data.adresse.trim(),
    updatedAt: serverTimestamp(),
  });
export const demanderRemboursement = async ({
  colis,
  montant,
  ownerUid,
  clientEmail = "",
  motif = "",
}) => {
  const ref = await addDoc(collection(db, "remboursements"), {
    colisId: colis.id,
    colisCode: colis.code || colis.id,
    ownerUid,
    clientEmail,
    montant: Number(montant),
    motif,
    status: "en_attente",
    createdAt: serverTimestamp(),
  });
  await addDoc(collection(db, "notifications"), {
    userUid: ownerUid,
    title: "Demande de remboursement envoyée",
    message: `Votre demande pour ${colis.code || colis.id} est en attente de traitement.`,
    read: false,
    createdAt: serverTimestamp(),
  });
  return ref.id;
};
export const traiterRemboursement = async (
  remboursement,
  decision,
  adminUid,
) => {
  await updateDoc(doc(db, "remboursements", remboursement.id), {
    status: decision,
    processedBy: adminUid,
    processedAt: serverTimestamp(),
  });
  if (decision === "approuve") {
    await updateDoc(doc(db, "colis", remboursement.colisId), {
      status: "rembourse",
      updatedAt: serverTimestamp(),
      updatedBy: adminUid,
      historiqueStatuts: arrayUnion({
        status: "rembourse",
        at: new Date(),
        by: adminUid,
      }),
    });
    await addDoc(collection(db, "paiements"), {
      clientUid: remboursement.ownerUid,
      clientEmail: remboursement.clientEmail || "",
      colisId: remboursement.colisId,
      montant: remboursement.montant,
      type: "remboursement",
      status: "approuve",
      adminUid,
      createdAt: serverTimestamp(),
    });
  }
  await addDoc(collection(db, "notifications"), {
    userUid: remboursement.ownerUid,
    title: "Demande de remboursement traitée",
    message: `Votre demande est ${decision === "approuve" ? "approuvée" : "refusée"}.`,
    read: false,
    createdAt: serverTimestamp(),
  });
};
export const renvoyerColisRetour = async (
  colis,
  nouveauDestinataire,
  ownerUid,
) => {
  const ref = doc(collection(db, "colis"));
  const { id: oldId, ...parcelData } = colis;
  await setDoc(ref, {
    ...parcelData,
    code: `COL-${Date.now().toString(36).toUpperCase()}-${ref.id.slice(0, 5).toUpperCase()}`,
    destinataire: nouveauDestinataire.nom,
    telephone1: nouveauDestinataire.telephone,
    adresse: nouveauDestinataire.adresse,
    ville: nouveauDestinataire.ville,
    ownerUid,
    status: "en_attente",
    historiqueStatuts: [{ status: "en_attente", at: new Date(), by: ownerUid }],
    colisOrigineId: colis.id,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await addDoc(collection(db, "notifications"), {
    userUid: ownerUid,
    title: "Colis renvoyé",
    message: `Une nouvelle expédition ${ref.id} est en attente de validation.`,
    read: false,
    createdAt: serverTimestamp(),
  });
  return ref.id;
};
export const marquerNotificationLue = (id) =>
  updateDoc(doc(db, "notifications", id), { read: true });

export const ecouterMesColis = (uid, cb) =>
  onSnapshot(
    query(collection(db, "colis"), where("ownerUid", "==", uid)),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
  );
export const ecouterMesNotifications = (uid, cb) =>
  onSnapshot(
    query(collection(db, "notifications"), where("userUid", "==", uid)),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
  );
export const ecouterMesPaiements = (uid, cb) =>
  onSnapshot(
    query(collection(db, "paiements"), where("clientUid", "==", uid)),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
  );
export const ecouterMesRemboursements = (uid, cb) =>
  onSnapshot(
    query(collection(db, "remboursements"), where("ownerUid", "==", uid)),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
  );
export const ecouterMonProfil = (uid, cb) =>
  onSnapshot(doc(db, "users", uid), (s) => {
    if (s.exists()) cb({ id: s.id, ...s.data() });
  });
