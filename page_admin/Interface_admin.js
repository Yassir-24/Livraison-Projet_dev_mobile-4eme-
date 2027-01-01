import React, { useEffect, useMemo, useState } from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput,Alert, ActivityIndicator,
} from 'react-native';
import { auth } from '../database/firebase';
import { ecouterCollection, changerStatutColis, validerClient, enregistrerPaiement,traiterRemboursement, deconnexion,
} from '../database/operation_firebase';

const statuses = [ 'confirme', 'expedie_au_centre', 'mise_en_distribution','livre', 'retour', 'annule',
];

const labels = {
    en_attente: 'En attente',
    confirme: 'Confirmé',
    expedie_au_centre: 'Expédié au centre',
    mise_en_distribution: 'En distribution',
    livre: 'Livré',
    retour: 'Retour',
    annule: 'Annulé',
};

export default function AdminScreen({ navigation }) {
    const [tab, setTab] = useState('Accueil'),
        [colis, setColis] = useState([]),
        [clients, setClients] = useState([]),
        [payments, setPayments] = useState([]),
        [refunds, setRefunds] = useState([]),
        [search, setSearch] = useState(''),
        [page, setPage] = useState(0),
        [loading, setLoading] = useState(true),
        [email, setEmail] = useState(''),
        [amount, setAmount] = useState('');

    useEffect(() => {
        const a = ecouterCollection('colis', setColis),
            b = ecouterCollection('users', setClients),
            c = ecouterCollection('paiements', setPayments),
            d = ecouterCollection('remboursements', setRefunds),
            t = setTimeout(() => setLoading(false), 700);
        return () => {
            a();
            b();
            c();
            d();
            clearTimeout(t);
        };
    }, []);
    const filtered = useMemo(
        () =>
            colis.filter((c) =>
                `${c.code || ''} ${c.destinataire || ''} ${c.ville || ''}`
                    .toLowerCase()
                    .includes(search.toLowerCase()),
            ),
        [colis, search],
    );
    const change = (c, status) =>
        Alert.alert('Confirmer', `Nouveau statut : ${labels[status]} ?`, [
            { text: 'Annuler', style: 'cancel' },
            {
                text: 'Valider',
                onPress: () =>
                    changerStatutColis(c, status, auth.currentUser.uid).catch((e) =>
                        Alert.alert('Erreur', e.message),
                    ),
            },
        ]);
    const activate = (c) =>
        Alert.alert('Activation', `Activer ${c.email} ?`, [
            { text: 'Annuler', style: 'cancel' },
            {
                text: 'Activer',
                onPress: () =>
                    validerClient(c, true).catch((e) => Alert.alert('Erreur', e.message)),
            },
        ]);
    const btn = (title, fn, primary = false) => (
        <TouchableOpacity onPress={fn} style={[s.btn, primary && s.primary]}>
            <Text style={[s.btnText, primary && { color: '#fff' }]}>{title}</Text>
        </TouchableOpacity>
    );
    const card = (c) => (
        <View style={s.card} key={c.id}>
            <View style={{ flex: 1 }}>
                <Text style={s.code}>{c.code || c.id}</Text>
                <Text style={s.name}>{c.destinataire || 'Destinataire'}</Text>
                <Text style={s.muted}>
                    {c.telephone1 || ''} · {c.ville || ''} · {c.prix || 0} DH
                </Text>
                <Text style={s.status}>{labels[c.status] || c.status}</Text>
            </View>
            {c.status === 'en_attente' ? (
                <View>
                    {btn('Confirmer', () => change(c, 'confirme'), true)}
                    {btn('Annuler', () => change(c, 'annule'))}
                </View>
            ) : (
                btn('Statut', () =>
                    Alert.alert(
                        'Choisir statut',
                        undefined,
                        statuses
                            .filter((x) => x !== c.status)
                            .map((x) => ({ text: labels[x], onPress: () => change(c, x) }))
                            .concat([{ text: 'Fermer', style: 'cancel' }]),
                    ),
                )
            )}
        </View>
    );
    const stats = [
        ['À valider', colis.filter((c) => c.status === 'en_attente').length],
        ['Livrés', colis.filter((c) => c.status === 'livre').length],
        ['Retours', colis.filter((c) => c.status === 'retour').length],
        ['Clients actifs', clients.filter((c) => c.role === 'client' && c.active).length],
    ];
    return (
        <View style={s.root}>
            <View style={s.header}>
                <View>
                    <Text style={s.brand}>LIVRAISON</Text>
                    <Text style={s.muted}>Espace administration</Text>
                </View>
                {btn('Quitter', async () => {
                    await deconnexion();
                    navigation.reset({ index: 0, routes: [{ name: 'InterfaceConnexion' }] });
                })}
            </View>
            <View style={s.tabs}>
                {['Accueil', 'Colis', 'Clients', 'Paiements', 'Remboursements'].map((x) => (
                    <TouchableOpacity
                        key={x}
                        onPress={() => setTab(x)}
                        style={[s.tab, tab === x && s.selected]}
                    >
                        <Text style={{ color: tab === x ? '#20864b' : '#777', fontWeight: '600' }}>
                            {x}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
            {loading ? (
                <ActivityIndicator size="large" color="#20864b" style={{ marginTop: 35 }} />
            ) : (
                <ScrollView contentContainerStyle={s.content}>
                    {tab === 'Accueil' && (
                        <>
                            <Text style={s.title}>Tableau de bord</Text>
                            <View style={s.stats}>
                                {stats.map(([n, v]) => (
                                    <View key={n} style={s.stat}>
                                        <Text style={s.number}>{v}</Text>
                                        <Text style={s.muted}>{n}</Text>
                                    </View>
                                ))}
                            </View>
                            <Text style={s.section}>Colis à valider</Text>
                            {colis.filter((c) => c.status === 'en_attente').map(card)}
                            <Text style={s.section}>Nouvelles inscriptions</Text>
                            {clients
                                .filter((c) => c.role === 'client' && !c.active)
                                .map((c) => (
                                    <View key={c.id} style={s.card}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={s.name}>{c.nom}</Text>
                                            <Text style={s.muted}>
                                                {c.email} · {c.shopName}
                                            </Text>
                                        </View>
                                        {btn('Activer', () => activate(c), true)}
                                    </View>
                                ))}
                        </>
                    )}
                    {tab === 'Colis' && (
                        <>
                            <Text style={s.title}>Gestion des colis</Text>
                            <TextInput
                                value={search}
                                onChangeText={setSearch}
                                placeholder="Code, destinataire ou ville"
                                style={s.input}
                            />
                            {filtered.slice(page * 10, page * 10 + 10).map(card)}
                            <View
                                style={{
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginTop: 8,
                                }}
                            >
                                {btn('Précédent', () => setPage(Math.max(0, page - 1)))}
                                <Text style={s.muted}>Page {page + 1}</Text>
                                {btn('Suivant', () =>
                                    setPage((page + 1) * 10 < filtered.length ? page + 1 : page),
                                )}
                            </View>
                        </>
                    )}
                    {tab === 'Clients' && (
                        <>
                            <Text style={s.title}>Gestion des clients</Text>
                            {clients
                                .filter((c) => c.role === 'client')
                                .map((c) => (
                                    <View key={c.id} style={s.card}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={s.name}>{c.nom}</Text>
                                            <Text style={s.muted}>
                                                {c.email} · {c.shopName}
                                            </Text>
                                            <Text style={s.status}>
                                                {c.active ? 'Actif' : 'En attente'}
                                            </Text>
                                        </View>
                                        {!c.active && btn('Activer', () => activate(c), true)}
                                    </View>
                                ))}
                        </>
                    )}
                    {tab === 'Remboursements' && (
                        <>
                            <Text style={s.title}>Demandes de remboursement</Text>
                            {refunds.map((r) => (
                                <View key={r.id} style={s.card}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={s.code}>{r.colisCode}</Text>
                                        <Text style={s.name}>{r.montant} DH</Text>
                                        <Text style={s.muted}>
                                            Motif : {r.motif || 'Non précisé'}
                                        </Text>
                                        <Text style={s.status}>{r.status}</Text>
                                    </View>
                                    {r.status === 'en_attente' && (
                                        <View>
                                            {btn(
                                                'Approuver',
                                                () =>
                                                    Alert.alert(
                                                        'Confirmer',
                                                        'Approuver ce remboursement ?',
                                                        [
                                                            { text: 'Annuler', style: 'cancel' },
                                                            {
                                                                text: 'Oui',
                                                                onPress: () =>
                                                                    traiterRemboursement(
                                                                        r,
                                                                        'approuve',
                                                                        auth.currentUser.uid,
                                                                    ).catch((e) =>
                                                                        Alert.alert(
                                                                            'Erreur',
                                                                            e.message,
                                                                        ),
                                                                    ),
                                                            },
                                                        ],
                                                    ),
                                                true,
                                            )}
                                            {btn('Refuser', () =>
                                                Alert.alert(
                                                    'Confirmer',
                                                    'Refuser cette demande ?',
                                                    [
                                                        { text: 'Annuler', style: 'cancel' },
                                                        {
                                                            text: 'Refuser',
                                                            onPress: () =>
                                                                traiterRemboursement(
                                                                    r,
                                                                    'refuse',
                                                                    auth.currentUser.uid,
                                                                ).catch((e) =>
                                                                    Alert.alert(
                                                                        'Erreur',
                                                                        e.message,
                                                                    ),
                                                                ),
                                                        },
                                                    ],
                                                ),
                                            )}
                                        </View>
                                    )}
                                </View>
                            ))}
                            {!refunds.length && (
                                <Text style={s.muted}>Aucune demande de remboursement.</Text>
                            )}
                        </>
                    )}
                    {tab === 'Paiements' && (
                        <>
                            <Text style={s.title}>Gestion des paiements</Text>
                            <Text style={s.section}>Enregistrer un versement</Text>
                            <TextInput
                                value={email}
                                onChangeText={setEmail}
                                placeholder="Email du client"
                                style={s.input}
                            />
                            <TextInput
                                value={amount}
                                onChangeText={setAmount}
                                placeholder="Montant en DH"
                                keyboardType="decimal-pad"
                                style={s.input}
                            />
                            {btn(
                                'Enregistrer',
                                async () => {
                                    if (!email || Number(amount) <= 0) {
                                        Alert.alert(
                                            'Erreur',
                                            'Saisir un email et un montant valide.',
                                        );
                                        return;
                                    }
                                    const target = clients.find(
                                        (c) =>
                                            (c.email || '').toLowerCase() ===
                                            email.trim().toLowerCase(),
                                    );
                                    if (!target) {
                                        Alert.alert(
                                            'Client introuvable',
                                            'Aucun compte ne correspond à cet email.',
                                        );
                                        return;
                                    }
                                    try {
                                        await enregistrerPaiement({
                                            clientUid: target.id,
                                            clientEmail: target.email,
                                            montant: Number(amount),
                                            type: 'versement',
                                            status: 'effectue',
                                            adminUid: auth.currentUser.uid,
                                        });
                                        setEmail('');
                                        setAmount('');
                                        Alert.alert('Succès', 'Paiement enregistré.');
                                    } catch (e) {
                                        Alert.alert('Erreur', e.message);
                                    }
                                },
                                true,
                            )}
                            <Text style={s.section}>Historique</Text>
                            {payments.map((p) => (
                                <View key={p.id} style={s.card}>
                                    <Text style={{ flex: 1 }}>{p.clientEmail}</Text>
                                    <Text style={s.code}>{p.montant} DH</Text>
                                </View>
                            ))}
                        </>
                    )}
                </ScrollView>
            )}
        </View>
    );
}
const s = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#f5f7f6' },
    header: {
        paddingTop: 48,
        paddingHorizontal: 18,
        paddingBottom: 14,
        backgroundColor: '#fff',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    brand: { fontSize: 21, fontWeight: 'bold', color: '#20864b' },
    muted: { color: '#777', fontSize: 13, marginTop: 4 },
    tabs: { flexDirection: 'row', backgroundColor: '#fff' },
    tab: {
        flex: 1,
        alignItems: 'center',
        padding: 13,
        borderBottomWidth: 3,
        borderBottomColor: 'transparent',
    },
    selected: { borderBottomColor: '#20864b' },
    content: { padding: 15, paddingBottom: 40 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#26342a', marginBottom: 16 },
    stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
    stat: { width: '48%', backgroundColor: '#fff', padding: 15, borderRadius: 12 },
    number: { fontSize: 25, fontWeight: 'bold', color: '#20864b' },
    section: { fontSize: 17, fontWeight: 'bold', marginTop: 20, marginBottom: 10 },
    card: {
        backgroundColor: '#fff',
        padding: 13,
        borderRadius: 11,
        marginBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    code: { fontWeight: 'bold', color: '#20864b' },
    name: { fontSize: 15, fontWeight: 'bold', marginTop: 4 },
    status: { color: '#9a6b19', fontWeight: '600', marginTop: 5, fontSize: 12 },
    btn: {
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderWidth: 1,
        borderColor: '#20864b',
        borderRadius: 8,
        alignItems: 'center',
        marginVertical: 3,
    },
    primary: { backgroundColor: '#20864b' },
    btnText: { fontWeight: 'bold', fontSize: 12, color: '#20864b' },
    input: {
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 9,
        borderWidth: 1,
        borderColor: '#dce4de',
        marginBottom: 10,
    },
});