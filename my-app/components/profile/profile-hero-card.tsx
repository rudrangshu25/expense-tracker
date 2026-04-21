import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type ProfileHeroCardProps = {
  name: string;
  email: string;
  memberSince: string;
  plan: string;
};

export function ProfileHeroCard({ name, email, memberSince, plan }: ProfileHeroCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.avatarWrap}>
          <Ionicons name="person" size={30} color="#f4f6f8" />
        </View>

        <View style={styles.infoWrap}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.email}>{email}</Text>
          <Text style={styles.memberSince}>{memberSince}</Text>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.planPill}>
          <Text style={styles.planText}>{plan}</Text>
        </View>

        <Pressable style={styles.editButton}>
          <Ionicons name="create-outline" size={14} color="#4e5a40" />
          <Text style={styles.editText}>Edit Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderColor: '#e8e8e8',
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  avatarWrap: {
    alignItems: 'center',
    backgroundColor: '#1f2b37',
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  infoWrap: {
    flex: 1,
  },
  name: {
    color: '#24272c',
    fontSize: 19,
    fontWeight: '800',
  },
  email: {
    color: '#636975',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  memberSince: {
    color: '#8b919d',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  bottomRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  planPill: {
    backgroundColor: '#e8eddf',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  planText: {
    color: '#4f5e3f',
    fontSize: 11,
    fontWeight: '700',
  },
  editButton: {
    alignItems: 'center',
    backgroundColor: '#f0f2ec',
    borderRadius: 12,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  editText: {
    color: '#4e5a40',
    fontSize: 12,
    fontWeight: '700',
  },
});
