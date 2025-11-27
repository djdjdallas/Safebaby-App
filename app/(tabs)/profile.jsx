import { View, Text, StyleSheet, Pressable, Alert, Linking } from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import SafeAreaWrapper from '../../components/layout/SafeAreaWrapper'
import Button from '../../components/ui/Button'
import { useAuth } from '../../hooks/useAuth'
import { useSubscription } from '../../hooks/useSubscription'

/**
 * Profile/Settings screen
 */
export default function ProfileScreen() {
  const router = useRouter()
  const { user, signOut } = useAuth()
  const { isPro, subscription } = useSubscription()

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut()
          router.replace('/(auth)/login')
        },
      },
    ])
  }

  const openWebsite = () => {
    Linking.openURL('https://safebaby.co')
  }

  const openPrivacyPolicy = () => {
    Linking.openURL('https://safebaby.co/privacy')
  }

  const openTerms = () => {
    Linking.openURL('https://safebaby.co/terms')
  }

  const openSupport = () => {
    Linking.openURL('https://safebaby.co/support')
  }

  if (!user) {
    return (
      <SafeAreaWrapper>
        <View style={styles.container}>
          <Text style={styles.title}>Profile</Text>
          <View style={styles.content}>
            <Text style={styles.subtitle}>
              Sign in to access all features
            </Text>
            <Button
              onPress={() => router.push('/(auth)/login')}
              variant="primary"
              size="large"
              style={{ marginTop: 24 }}
            >
              Sign In
            </Button>
          </View>
        </View>
      </SafeAreaWrapper>
    )
  }

  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        {/* User Info */}
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={32} color="#3B82F6" />
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user.email}</Text>
            {isPro ? (
              <View style={styles.proBadge}>
                <Ionicons name="star" size={14} color="#F59E0B" />
                <Text style={styles.proText}>Pro Member</Text>
              </View>
            ) : (
              <Text style={styles.userSubtitle}>Free Account</Text>
            )}
          </View>
        </View>

        {/* Subscription Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subscription</Text>
          {isPro ? (
            <Pressable style={styles.menuItem} onPress={openWebsite}>
              <View style={styles.menuItemLeft}>
                <Ionicons name="star" size={20} color="#6B7280" />
                <Text style={styles.menuItemText}>Manage Subscription</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </Pressable>
          ) : (
            <Pressable
              style={styles.upgradeCard}
              onPress={() => router.push('/upgrade')}
            >
              <View style={styles.upgradeContent}>
                <Text style={styles.upgradeTitle}>Upgrade to Pro</Text>
                <Text style={styles.upgradeDescription}>
                  Detailed contaminant levels, comparisons, and more
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={24} color="#3B82F6" />
            </Pressable>
          )}
        </View>

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <Pressable style={styles.menuItem} onPress={openPrivacyPolicy}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="shield-checkmark" size={20} color="#6B7280" />
              <Text style={styles.menuItemText}>Privacy Policy</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </Pressable>
          <Pressable style={styles.menuItem} onPress={openTerms}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="document-text" size={20} color="#6B7280" />
              <Text style={styles.menuItemText}>Terms of Service</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </Pressable>
          <Pressable style={styles.menuItem} onPress={openSupport}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="help-circle" size={20} color="#6B7280" />
              <Text style={styles.menuItemText}>Help & Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </Pressable>
        </View>

        {/* Sign Out */}
        <View style={styles.section}>
          <Button
            onPress={handleSignOut}
            variant="secondary"
            size="large"
          >
            Sign Out
          </Button>
        </View>

        {/* App Info */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>SafeBaby v1.0.0</Text>
          <Pressable onPress={openWebsite}>
            <Text style={styles.footerLink}>safebaby.co</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaWrapper>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    marginHorizontal: 24,
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  userSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  proBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  proText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F59E0B',
  },
  section: {
    marginBottom: 32,
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  upgradeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    padding: 16,
    borderRadius: 12,
  },
  upgradeContent: {
    flex: 1,
  },
  upgradeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3B82F6',
    marginBottom: 4,
  },
  upgradeDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuItemText: {
    fontSize: 16,
    color: '#111827',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 8,
  },
  footerText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  footerLink: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '600',
  },
})
